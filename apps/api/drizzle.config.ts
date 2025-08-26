import type { Config } from 'drizzle-kit'

export default {
  schema: './src/db/schema.ts',
  out: './migrations',
  driver: 'mysql2',
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'bracketbid',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'bracketbid',
  },
  verbose: true,
  strict: true,
} satisfies Config