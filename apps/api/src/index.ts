import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import session from 'express-session'
import passport from 'passport'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { config } from './config/database'
import { logger } from './utils/logger'
import { errorHandler } from './middleware/errorHandler'
import { authRoutes } from './routes/auth'
import { organizationRoutes } from './routes/organizations'
import { eventRoutes } from './routes/events'
import { tournamentRoutes } from './routes/tournaments'
import { auctionRoutes } from './routes/auctions'

const app = express()
const server = createServer(app)
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env['CLIENT_URL'] || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
})

// Middleware
app.use(helmet())
app.use(cors({
  origin: process.env['CLIENT_URL'] || 'http://localhost:5173',
  credentials: true
}))
app.use(compression())
app.use(limiter)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Session configuration
app.use(session({
  secret: config.jwt.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env['NODE_ENV'] === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}))

// Initialize Passport
app.use(passport.initialize())
app.use(passport.session())

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { 
    ip: req.ip, 
    userAgent: req.get('User-Agent') 
  })
  next()
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/organizations', organizationRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/tournaments', tournamentRoutes)
app.use('/api/auctions', auctionRoutes)

// Socket.IO for real-time features
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`)

  socket.on('join-tournament', (tournamentId) => {
    socket.join(`tournament-${tournamentId}`)
    logger.info(`Client ${socket.id} joined tournament ${tournamentId}`)
  })

  socket.on('join-auction', (auctionId) => {
    socket.join(`auction-${auctionId}`)
    logger.info(`Client ${socket.id} joined auction ${auctionId}`)
  })

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`)
  })
})

// Error handling
app.use(errorHandler)

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

const PORT = process.env['PORT'] || 3000

server.listen(PORT, () => {
  logger.info(`🚀 BracketBid API server running on port ${PORT}`)
  logger.info(`📊 Environment: ${process.env['NODE_ENV'] || 'development'}`)
})