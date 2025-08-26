import winston from 'winston'

const { combine, timestamp, errors, json, colorize, simple } = winston.format

// Create logger instance - use console-only for production
export const logger = winston.createLogger({
  level: process.env['LOG_LEVEL'] || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp(),
    simple()
  ),
  defaultMeta: {
    service: 'bracketbid-api'
  },
  transports: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        simple()
      )
    })
  ]
})