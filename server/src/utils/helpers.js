/**
 * Utility helper functions
 */

/**
 * Generate a random token string
 * @param {number} length - Token length (default 64)
 * @returns {string} Random hex string
 */
const crypto = require('crypto');

const generateToken = (length = 64) => {
    return crypto.randomBytes(length).toString('hex');
};

/**
 * Calculate time difference in minutes
 */
const getMinutesDiff = (date1, date2) => {
    return Math.abs((date2 - date1) / (1000 * 60));
};

/**
 * Sanitize user object for API response (remove sensitive fields)
 */
const sanitizeUser = (user) => {
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.password;
    delete userObj.refreshToken;
    delete userObj.__v;
    delete userObj.passwordResetToken;
    delete userObj.passwordResetExpires;
    delete userObj.emailVerificationToken;
    delete userObj.emailVerificationExpires;
    return userObj;
};

/**
 * Parse pagination params from query
 */
const parsePagination = (query) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
    const skip = (page - 1) * limit;
    return { page, limit, skip };
};

/**
 * Sleep utility for rate limiting
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = {
    generateToken,
    getMinutesDiff,
    sanitizeUser,
    parsePagination,
    sleep,
};
