const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');

const config = require('./config');
const connectDB = require('./config/database');
const morganMiddleware = require('./middleware/morgan');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const resumeRoutes = require('./routes/resume.routes');
const interviewRoutes = require('./routes/interview.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const aiRoutes = require('./routes/ai.routes');
const contactRoutes = require('./routes/contact.routes');

// Create Express app
const app = express();

// ─── SENTRY ERROR TRACKING ────────────────────────────────────
if (config.sentryDsn) {
    const Sentry = require('@sentry/node');
    Sentry.init({
        dsn: config.sentryDsn,
        environment: config.env,
        tracesSampleRate: config.isProd ? 0.2 : 1.0,
    });
    app.use(Sentry.Handlers.requestHandler());
    logger.info('Sentry error tracking initialized');
}

// ─── SECURITY MIDDLEWARE ────────────────────────────────────
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: config.isProd ? undefined : false,
}));

app.use(cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(mongoSanitize()); // Prevent NoSQL injection
app.use(hpp()); // Prevent HTTP parameter pollution

// ─── GENERAL MIDDLEWARE ────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(compression());
app.use(morganMiddleware);

// ─── RATE LIMITING ────────────────────────────────────
app.use('/api/', apiLimiter);

// ─── SWAGGER DOCS ────────────────────────────────────
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'ResuView API',
            version: '1.0.0',
            description: 'AI-Powered Resume Builder & Interview Simulator Platform API',
            contact: { name: 'ResuView Team', email: 'support@resuview.ai' },
        },
        servers: [{ url: '/api/v1', description: 'API v1' }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: ['./src/routes/*.js'],
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'ResuView API Docs',
}));

// ─── HEALTH CHECK ────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'ResuView API is running',
        environment: config.env,
        timestamp: new Date().toISOString(),
    });
});

// ─── API ROUTES ────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/resumes', resumeRoutes);
app.use('/api/v1/interviews', interviewRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/contact', contactRoutes);

// ─── SENTRY ERROR HANDLER (must be before other error handlers) ────────
if (config.sentryDsn) {
    const Sentry = require('@sentry/node');
    app.use(Sentry.Handlers.errorHandler());
}

// ─── ERROR HANDLING ────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── SERVER STARTUP ────────────────────────────────────
const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Start HTTP server
        const PORT = config.port;
        const server = app.listen(PORT, () => {
            logger.info(`🚀 Server running in ${config.env} mode on port ${PORT}`);
            logger.info(`📡 API available at http://localhost:${PORT}/api/v1`);
        });

        // Initialize Socket.io
        const { Server } = require('socket.io');
        const io = new Server(server, {
            cors: {
                origin: config.clientUrl,
                methods: ['GET', 'POST'],
                credentials: true,
            },
        });

        // Make io accessible in routes
        app.set('io', io);

        // Socket.io connection handling
        io.on('connection', (socket) => {
            logger.debug(`Socket connected: ${socket.id}`);

            socket.on('join-room', (roomId) => {
                socket.join(roomId);
                logger.debug(`Socket ${socket.id} joined room: ${roomId}`);
            });

            socket.on('disconnect', () => {
                logger.debug(`Socket disconnected: ${socket.id}`);
            });
        });

        // Graceful shutdown
        const gracefulShutdown = (signal) => {
            logger.info(`${signal} received. Shutting down gracefully...`);
            server.close(() => {
                logger.info('HTTP server closed');
                process.exit(0);
            });

            // Force close after 10 seconds
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Unhandled rejections
        process.on('unhandledRejection', (reason, promise) => {
            logger.error('Unhandled Rejection:', reason);
        });

        process.on('uncaughtException', (error) => {
            logger.error('Uncaught Exception:', error);
            process.exit(1);
        });
    } catch (error) {
        logger.error(`Failed to start server: ${error.message}`);
        process.exit(1);
    }
};

startServer();

module.exports = app;
