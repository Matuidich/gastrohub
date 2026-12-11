import { app } from './app.js'
import { config } from './config.js'
import { pool } from './database.js'

const server = app.listen(config.port, config.host, () => {
  console.log(`GastroHub API disponible en http://${config.host}:${config.port}/api`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => pool.end()))
}
