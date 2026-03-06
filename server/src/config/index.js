const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  // Application
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',

  // MongoDB
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/resuview',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    expire: process.env.JWT_EXPIRE || '15m',
    refreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',
  },

  // Gemini (Google AI)
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },

  // Email (SMTP)
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  // Client
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  // Sentry
  sentryDsn: process.env.SENTRY_DSN,

  // Judge0
  judge0: {
    apiUrl: process.env.JUDGE0_API_URL,
    apiKey: process.env.JUDGE0_API_KEY,
  },
};

// Validation for critical config in production
if (config.isProd) {
  const required = ['jwt.secret', 'jwt.refreshSecret', 'mongoUri'];
  for (const key of required) {
    const value = key.split('.').reduce((obj, k) => obj?.[k], config);
    if (!value) {
      throw new Error(`Missing required config: ${key}`);
    }
  }
}

module.exports = config;
