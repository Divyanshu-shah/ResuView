const morgan = require('morgan');
const logger = require('../utils/logger');

// Create a custom Morgan stream that pipes to Winston
const stream = {
    write: (message) => {
        logger.http(message.trim());
    },
};

// Skip logging in test environment
const skip = () => {
    const env = process.env.NODE_ENV || 'development';
    return env === 'test';
};

// Morgan middleware with custom format
const morganMiddleware = morgan(
    ':remote-addr :method :url :status :res[content-length] - :response-time ms',
    { stream, skip }
);

module.exports = morganMiddleware;
