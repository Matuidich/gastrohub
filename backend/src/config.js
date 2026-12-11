import { config as loadEnv } from 'dotenv'
import { fileURLToPath } from 'node:url'

const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_ID)
if (!onRailway) loadEnv({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

const localOrigins = 'http://localhost:5173,http://127.0.0.1:5173'

function port(name, fallback) {
  const value = Number(process.env[name] || fallback)
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} debe contener un puerto entre 1 y 65535`)
  }
  return value
}

export const config = {
  host: process.env.HOST || (onRailway ? '0.0.0.0' : '127.0.0.1'),
  port: port('PORT', 3001),
  corsOrigins: (process.env.CORS_ORIGINS || (onRailway ? '' : localOrigins))
    .split(',').map((origin) => origin.trim().replace(/\/+$/, '')).filter(Boolean),
  database: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: port('DB_PORT', 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY || undefined,
    database: process.env.DB_NAME || 'gastrohub',
  },
}
