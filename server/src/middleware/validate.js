const ApiError = require('../utils/ApiError');

/**
 * Middleware factory for Zod validation
 * @param {import('zod').ZodSchema} schema - Zod validation schema
 * @param {'body' | 'query' | 'params'} source - Request property to validate
 */
const validate = (schema, source = 'body') => {
    return (req, res, next) => {
        try {
            const result = schema.safeParse(req[source]);

            if (!result.success) {
                const errors = result.error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));

                throw ApiError.validation(errors);
            }

            // Replace with parsed (and potentially transformed) data
            req[source] = result.data;
            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = validate;
