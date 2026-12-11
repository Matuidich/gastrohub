import cors from 'cors'
import express from 'express'
import { authenticate } from './auth.js'
import { config } from './config.js'
import { pool } from './database.js'
import { errorHandler } from './errors.js'
import { categories, dishes } from './routes/catalog.js'
import { orders } from './routes/orders.js'

export const app = express()

app.disable('x-powered-by')
app.use('/api', cors({ origin: config.corsOrigins }))
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.use('/api', express.json({ limit: '32kb' }))

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1 FROM categories LIMIT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch {
    res.status(503).json({ message: 'Verifica la conexión a MySQL y la importación de gastrohub.sql.' })
  }
})

app.get('/api/auth/me', authenticate, (_req, res) => res.json(res.locals.user))
app.use('/api/categories', authenticate, categories)
app.use('/api/dishes', authenticate, dishes)
app.use('/api/orders', authenticate, orders)
app.use((_req, res) => res.status(404).json({ message: 'Ruta no encontrada.' }))
app.use(errorHandler)
