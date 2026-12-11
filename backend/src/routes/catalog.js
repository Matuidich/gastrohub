import { Router } from 'express'
import { requireAdmin } from '../auth.js'
import { pool } from '../database.js'
import { HttpError } from '../errors.js'
import { amount, choice, id, imageUrl, object, text } from '../validation.js'

export const categories = Router()
export const dishes = Router()

const categorySelect = 'SELECT id, name, description FROM categories'
const dishSelect = `SELECT d.id, d.category_id AS categoryId, c.name AS categoryName,
  d.name, d.description, d.price, d.image, d.ingredients, d.available, d.cuisine, d.difficulty, d.rating
  FROM dishes d JOIN categories c ON c.id = d.category_id`

function mapDish(row) {
  return { ...row, available: Boolean(row.available), ingredients: JSON.parse(row.ingredients) }
}

async function getCategory(categoryId) {
  const [[category]] = await pool.execute(`${categorySelect} WHERE id = ?`, [categoryId])
  if (!category) throw new HttpError(404, 'La categoría no existe.')
  return category
}

async function getDish(dishId) {
  const [[dish]] = await pool.execute(`${dishSelect} WHERE d.id = ?`, [dishId])
  if (!dish) throw new HttpError(404, 'El plato no existe.')
  return mapDish(dish)
}

function categoryValues(body) {
  const input = object(body)
  return [text(input.name, 'El nombre', 2, 80), text(input.description ?? '', 'La descripción', 0, 240)]
}

function dishValues(body) {
  const input = object(body)
  if (!Array.isArray(input.ingredients) || input.ingredients.length < 1 || input.ingredients.length > 30) {
    throw new HttpError(400, 'Ingresa entre 1 y 30 ingredientes.')
  }
  if (typeof input.available !== 'boolean') throw new HttpError(400, 'Indica si el plato está disponible.')
  return [
    id(input.categoryId), text(input.name, 'El nombre', 3, 120), text(input.description, 'La descripción', 1, 300),
    amount(input.price, 'El precio', 0.01, 999999.99, 2), imageUrl(input.image),
    JSON.stringify(input.ingredients.map((ingredient) => text(ingredient, 'El ingrediente', 1, 80))),
    input.available, text(input.cuisine, 'El tipo de cocina', 1, 60),
    choice(input.difficulty, ['Easy', 'Medium', 'Hard'], 'El nivel de dificultad'),
    amount(input.rating ?? 0, 'La valoración', 0, 5, 1),
  ]
}

categories.get('/', async (_req, res) => {
  const [rows] = await pool.query(`${categorySelect} ORDER BY name`)
  res.json(rows)
})
categories.get('/:id', async (req, res) => res.json(await getCategory(id(req.params.id))))

categories.post('/', requireAdmin, async (req, res) => {
  const [result] = await pool.execute('INSERT INTO categories (name, description) VALUES (?, ?)', categoryValues(req.body))
  res.location(`/api/categories/${result.insertId}`).status(201).json(await getCategory(result.insertId))
})
categories.put('/:id', requireAdmin, async (req, res) => {
  const categoryId = id(req.params.id)
  const [result] = await pool.execute('UPDATE categories SET name = ?, description = ? WHERE id = ?', [...categoryValues(req.body), categoryId])
  if (!result.affectedRows) throw new HttpError(404, 'La categoría no existe.')
  res.json(await getCategory(categoryId))
})
categories.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id(req.params.id)])
    if (!result.affectedRows) throw new HttpError(404, 'La categoría no existe.')
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') throw new HttpError(409, 'Mueve los platos a otra categoría antes de eliminarla.')
    throw error
  }
  res.sendStatus(204)
})

dishes.get('/', async (_req, res) => {
  const [rows] = await pool.query(`${dishSelect} ORDER BY d.id`)
  res.json(rows.map(mapDish))
})
dishes.get('/:id', async (req, res) => res.json(await getDish(id(req.params.id))))

dishes.post('/', requireAdmin, async (req, res) => {
  const [result] = await pool.execute(`INSERT INTO dishes
    (category_id, name, description, price, image, ingredients, available, cuisine, difficulty, rating)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, dishValues(req.body))
  res.location(`/api/dishes/${result.insertId}`).status(201).json(await getDish(result.insertId))
})
dishes.put('/:id', requireAdmin, async (req, res) => {
  const dishId = id(req.params.id)
  const [result] = await pool.execute(`UPDATE dishes SET category_id = ?, name = ?, description = ?, price = ?,
    image = ?, ingredients = ?, available = ?, cuisine = ?, difficulty = ?, rating = ? WHERE id = ?`, [...dishValues(req.body), dishId])
  if (!result.affectedRows) throw new HttpError(404, 'El plato no existe.')
  res.json(await getDish(dishId))
})
dishes.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM dishes WHERE id = ?', [id(req.params.id)])
    if (!result.affectedRows) throw new HttpError(404, 'El plato no existe.')
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') throw new HttpError(409, 'Este plato figura en pedidos. Puedes marcarlo como no disponible.')
    throw error
  }
  res.sendStatus(204)
})
