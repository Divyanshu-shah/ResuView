const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

/**
 * Authentication middleware
 * Validates JWT access token from Authorization header
 */
const authenticate = catchAsync(async (req, res, next) => {
    let token;

    // Extract token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        throw ApiError.unauthorized('Access denied. No token provided.');
    }

    // Verify token
    let decoded;
    try {
        decoded = jwt.verify(token, config.jwt.secret);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Token expired. Please refresh your token.');
        }
        throw ApiError.unauthorized('Invalid token.');
    }

    // Check if user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
        throw ApiError.unauthorized('User no longer exists.');
    }

    // Attach user to request
    req.user = user;
    next();
});

/**
 * Optional authentication middleware
 * Attaches user if token is present, but doesn't fail if not
 */
const optionalAuth = catchAsync(async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, config.jwt.secret);
            const user = await User.findById(decoded.id);
            if (user) {
                req.user = user;
            }
        } catch (error) {
            // Silently ignore — optional auth
        }
    }

    next();
});

/**
 * Require email verification middleware
 */
const requireVerification = (req, res, next) => {
    if (!req.user.isVerified) {
        throw ApiError.forbidden('Please verify your email address before accessing this resource.');
    }
    next();
};

module.exports = { authenticate, optionalAuth, requireVerification };
