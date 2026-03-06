/**
 * Wraps async route handlers to catch errors and pass to Express error handler.
 * Eliminates the need for try-catch in every controller.
 *
 * @param {Function} fn - Async route handler function
 * @returns {Function} Express middleware
 */
const catchAsync = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = catchAsync;
