import mysql from 'mysql2/promise'
import { config } from './config.js'

export const pool = mysql.createPool({
  ...config.database,
  connectionLimit: 10,
  decimalNumbers: true,
  charset: 'utf8mb4',
  timezone: 'Z',
  // MariaDB format for JSON columns, also used on MySQL with jsonStrings enabled.
  jsonStrings: true,
})

pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'")
})

export async function transaction(work) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await work(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
