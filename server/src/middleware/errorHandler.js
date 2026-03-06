const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const config = require('../config');

/**
 * Global error handling middleware
 * Catches all errors and returns consistent JSON responses
 */

// Handle specific error types
const handleCastError = (err) => {
    const message = `Invalid ${err.path}: ${err.value}`;
    return ApiError.badRequest(message);
};

const handleDuplicateKeyError = (err) => {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate value for field: ${field}. Please use another value.`;
    return ApiError.conflict(message);
};

const handleValidationError = (err) => {
    const errors = Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
    }));
    return ApiError.validation(errors);
};

const handleJWTError = () => {
    return ApiError.unauthorized('Invalid token. Please log in again.');
};

const handleJWTExpiredError = () => {
    return ApiError.unauthorized('Token expired. Please log in again.');
};

// Main error handler
const errorHandler = (err, req, res, next) => {
    let error = { ...err, message: err.message, stack: err.stack };

    // Log error
    logger.error(`${err.message}`, {
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        stack: err.stack,
    });

    // Handle specific MongoDB/JWT errors
    if (err.name === 'CastError') error = handleCastError(err);
    if (err.code === 11000) error = handleDuplicateKeyError(err);
    if (err.name === 'ValidationError') error = handleValidationError(err);
    if (err.name === 'JsonWebTokenError') error = handleJWTError();
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

    const statusCode = error.statusCode || 500;
    const status = error.status || 'error';

    // Response
    const response = {
        success: false,
        status,
        message: error.message || 'Internal Server Error',
    };

    // Include error details in development
    if (config.isDev) {
        response.errors = error.errors || [];
        response.stack = error.stack;
    }

    // Include validation errors in production too
    if (error.errors && error.errors.length > 0) {
        response.errors = error.errors;
    }

    res.status(statusCode).json(response);
};

// 404 handler for undefined routes
const notFoundHandler = (req, res, next) => {
    next(ApiError.notFound(`Route ${req.originalUrl} not found`));
};

module.exports = { errorHandler, notFoundHandler };
