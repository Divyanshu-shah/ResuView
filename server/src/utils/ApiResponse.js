/**
 * Standardized API response helpers
 */
class ApiResponse {
    static success(res, data = null, message = 'Success', statusCode = 200) {
        return res.status(statusCode).json({
            success: true,
            message,
            data,
        });
    }

    static created(res, data = null, message = 'Created successfully') {
        return res.status(201).json({
            success: true,
            message,
            data,
        });
    }

    static noContent(res) {
        return res.status(204).send();
    }

    static paginated(res, data, pagination, message = 'Success') {
        return res.status(200).json({
            success: true,
            message,
            data,
            pagination: {
                page: pagination.page,
                limit: pagination.limit,
                total: pagination.total,
                pages: Math.ceil(pagination.total / pagination.limit),
            },
        });
    }
}

module.exports = ApiResponse;
