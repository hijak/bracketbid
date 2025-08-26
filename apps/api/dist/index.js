"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const express_session_1 = __importDefault(require("express-session"));
const passport_1 = __importDefault(require("passport"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const database_1 = require("./config/database");
const logger_1 = require("./utils/logger");
const errorHandler_1 = require("./middleware/errorHandler");
const auth_1 = require("./routes/auth");
const organizations_1 = require("./routes/organizations");
const events_1 = require("./routes/events");
const tournaments_1 = require("./routes/tournaments");
const auctions_1 = require("./routes/auctions");
const app = (0, express_1.default)();
const server = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: process.env['CLIENT_URL'] || 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
});
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env['CLIENT_URL'] || 'http://localhost:5173',
    credentials: true
}));
app.use((0, compression_1.default)());
app.use(limiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Session configuration
app.use((0, express_session_1.default)({
    secret: database_1.config.jwt.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env['NODE_ENV'] === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
}));
// Initialize Passport
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
// Request logging
app.use((req, res, next) => {
    logger_1.logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });
    next();
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
// API routes
app.use('/api/auth', auth_1.authRoutes);
app.use('/api/organizations', organizations_1.organizationRoutes);
app.use('/api/events', events_1.eventRoutes);
app.use('/api/tournaments', tournaments_1.tournamentRoutes);
app.use('/api/auctions', auctions_1.auctionRoutes);
// Socket.IO for real-time features
io.on('connection', (socket) => {
    logger_1.logger.info(`Client connected: ${socket.id}`);
    socket.on('join-tournament', (tournamentId) => {
        socket.join(`tournament-${tournamentId}`);
        logger_1.logger.info(`Client ${socket.id} joined tournament ${tournamentId}`);
    });
    socket.on('join-auction', (auctionId) => {
        socket.join(`auction-${auctionId}`);
        logger_1.logger.info(`Client ${socket.id} joined auction ${auctionId}`);
    });
    socket.on('disconnect', () => {
        logger_1.logger.info(`Client disconnected: ${socket.id}`);
    });
});
// Error handling
app.use(errorHandler_1.errorHandler);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
const PORT = process.env['PORT'] || 3000;
server.listen(PORT, () => {
    logger_1.logger.info(`🚀 BracketBid API server running on port ${PORT}`);
    logger_1.logger.info(`📊 Environment: ${process.env['NODE_ENV'] || 'development'}`);
});
//# sourceMappingURL=index.js.map