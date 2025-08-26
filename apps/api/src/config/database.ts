import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { logger } from '../utils/logger'
import * as schema from '../db/schema'

export const config = {
  database: {
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '3306'),
    user: process.env['DB_USER'] || 'bracketbid',
    password: process.env['DB_PASSWORD'] || 'password',
    database: process.env['DB_NAME'] || 'bracketbid'
  },
  jwt: {
    secret: process.env['JWT_SECRET'] || 'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env['JWT_EXPIRES_IN'] || '7d'
  },
  redis: {
    host: process.env['REDIS_HOST'] || 'localhost',
    port: parseInt(process.env['REDIS_PORT'] || '6379'),
    password: process.env['REDIS_PASSWORD']
  }
}

// Database connection
const connection = mysql.createPool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})

export const db = drizzle(connection, { schema, mode: 'default' })

// Test database connection
export async function testConnection() {
  try {
    await connection.execute('SELECT 1')
    logger.info('✅ Database connection established')
  } catch (error) {
    logger.error('❌ Database connection failed:', error)
    process.exit(1)
  }
}