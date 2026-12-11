import { Router } from 'express'
import { requireAdmin } from '../auth.js'
import { pool, transaction } from '../database.js'
import { HttpError } from '../errors.js'
import { choice, id, integer, object } from '../validation.js'

export const orders = Router()

const transitions = {
  pending: ['pending', 'preparing', 'cancelled'],
  preparing: ['preparing', 'delivered', 'cancelled'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
}

function orderItems(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) {
    throw new HttpError(400, 'Agrega entre 1 y 30 platos distintos al pedido.')
  }
  const items = value.map((item) => {
    const input = object(item)
    return { dishId: id(input.dishId), quantity: integer(input.quantity, 'La cantidad', 99) }
  })
  if (new Set(items.map(({ dishId }) => dishId)).size !== items.length) {
    throw new HttpError(400, 'Cada plato debe figurar una sola vez en el pedido.')
  }
  return items
}

async function listOrders(connection, orderId) {
  const [rows] = await connection.execute(`
    SELECT o.id, o.table_number AS tableNumber, o.status, o.created_at AS createdAt,
      i.dish_id AS dishId, i.dish_name AS dishName, i.quantity, i.unit_price AS unitPrice, i.subtotal,
      COALESCE(SUM(i.subtotal) OVER (PARTITION BY o.id), 0) AS total
    FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
    ${orderId === undefined ? '' : 'WHERE o.id = ?'}
    ORDER BY o.id DESC, i.dish_id`, orderId === undefined ? [] : [orderId])

  const result = new Map()
  for (const { id: key, tableNumber, status, createdAt, total, dishId, dishName, quantity, unitPrice, subtotal } of rows) {
    if (!result.has(key)) result.set(key, { id: key, tableNumber, status, createdAt, total, items: [] })
    if (dishId !== null) result.get(key).items.push({ dishId, dishName, quantity, unitPrice, subtotal })
  }
  return [...result.values()]
}

async function getOrder(connection, orderId) {
  const [order] = await listOrders(connection, orderId)
  if (!order) throw new HttpError(404, 'El pedido no existe.')
  return order
}

async function replaceItems(connection, orderId, items, previousItems = []) {
  const dishIds = items.map(({ dishId }) => dishId)
  const [dishes] = await connection.execute(
    `SELECT id, name, price, available FROM dishes WHERE id IN (${dishIds.map(() => '?').join(', ')}) ORDER BY id FOR UPDATE`,
    dishIds,
  )
  const lines = items.map(({ dishId, quantity }) => {
    const dish = dishes.find((record) => record.id === dishId)
    const previous = previousItems.find((item) => item.dishId === dishId)
    if (!dish) throw new HttpError(409, `El plato #${dishId} ya no existe.`)
    if (!dish.available && quantity > (previous?.quantity ?? 0)) {
      throw new HttpError(409, `${dish.name} no está disponible para agregar más unidades.`)
    }
    return [orderId, dishId, previous?.dishName ?? dish.name, quantity, previous?.unitPrice ?? dish.price]
  })

  await connection.execute('DELETE FROM order_items WHERE order_id = ?', [orderId])
  await connection.execute(`INSERT INTO order_items (order_id, dish_id, dish_name, quantity, unit_price)
    VALUES ${lines.map(() => '(?, ?, ?, ?, ?)').join(', ')}`, lines.flat())
}

orders.get('/', async (_req, res) => res.json(await listOrders(pool)))
orders.get('/:id', async (req, res) => res.json(await getOrder(pool, id(req.params.id))))

orders.post('/', requireAdmin, async (req, res) => {
  const input = object(req.body)
  const tableNumber = integer(input.tableNumber, 'La mesa', 999)
  const items = orderItems(input.items)
  const order = await transaction(async (connection) => {
    const [result] = await connection.execute('INSERT INTO orders (table_number) VALUES (?)', [tableNumber])
    await replaceItems(connection, result.insertId, items)
    return getOrder(connection, result.insertId)
  })
  res.location(`/api/orders/${order.id}`).status(201).json(order)
})

orders.put('/:id', requireAdmin, async (req, res) => {
  const orderId = id(req.params.id)
  const input = object(req.body)
  const status = choice(input.status, Object.keys(transitions), 'El estado')
  const tableNumber = input.tableNumber === undefined ? undefined : integer(input.tableNumber, 'La mesa', 999)
  const items = input.items === undefined ? undefined : orderItems(input.items)
  const order = await transaction(async (connection) => {
    const [[current]] = await connection.execute('SELECT status FROM orders WHERE id = ? FOR UPDATE', [orderId])
    if (!current) throw new HttpError(404, 'El pedido no existe.')
    if (!transitions[current.status].includes(status)) throw new HttpError(409, 'El pedido no puede pasar a ese estado.')
    if (current.status !== 'pending' && (items || tableNumber !== undefined)) {
      throw new HttpError(409, 'La mesa y los platos solo se editan mientras el pedido está pendiente.')
    }
    if (items) {
      const previous = await getOrder(connection, orderId)
      await replaceItems(connection, orderId, items, previous.items)
    }
    await connection.execute('UPDATE orders SET status = ?, table_number = COALESCE(?, table_number) WHERE id = ?',
      [status, tableNumber ?? null, orderId])
    return getOrder(connection, orderId)
  })
  res.json(order)
})

orders.delete('/:id', requireAdmin, async (req, res) => {
  const [result] = await pool.execute('DELETE FROM orders WHERE id = ?', [id(req.params.id)])
  if (!result.affectedRows) throw new HttpError(404, 'El pedido no existe.')
  res.sendStatus(204)
})
