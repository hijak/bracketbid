"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApiError = exports.asyncHandler = exports.errorHandler = void 0;
const logger_1 = require("../utils/logger");
const errorHandler = (error, req, res, next) => {
    const { statusCode = 500, message = 'Internal Server Error' } = error;
    logger_1.logger.error('API Error:', {
        error: message,
        stack: error.stack,
        statusCode,
        method: req.method,
        path: req.path,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });
    // Don't leak error details in production
    const isDevelopment = process.env['NODE_ENV'] === 'development';
    res.status(statusCode).json({
        success: false,
        error: {
            message: isDevelopment ? message : 'Something went wrong',
            ...(isDevelopment && { stack: error.stack })
        }
    });
};
exports.errorHandler = errorHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
const createApiError = (message, statusCode = 500) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.isOperational = true;
    return error;
};
exports.createApiError = createApiError;
//# sourceMappingURL=errorHandler.js.map