const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');
const {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema,
} = require('../validators/auth.validator');

// ─── PUBLIC ROUTES (with rate limiting) ────────────────────────────────────

// Register
router.post(
    '/register',
    authLimiter,
    validate(registerSchema),
    authController.register
);

// Login
router.post(
    '/login',
    authLimiter,
    validate(loginSchema),
    authController.login
);

// Email verification
router.get(
    '/verify-email/:token',
    authController.verifyEmail
);

// Resend verification
router.post(
    '/resend-verification',
    authLimiter,
    authController.resendVerification
);

// Forgot password
router.post(
    '/forgot-password',
    passwordResetLimiter,
    validate(forgotPasswordSchema),
    authController.forgotPassword
);

// Reset password
router.post(
    '/reset-password/:token',
    passwordResetLimiter,
    validate(resetPasswordSchema),
    authController.resetPassword
);

// Refresh token
router.post(
    '/refresh-token',
    authController.refreshToken
);

// ─── PROTECTED ROUTES ────────────────────────────────────

// Get current user
router.get('/me', authenticate, authController.getMe);

// Change password
router.post(
    '/change-password',
    authenticate,
    validate(changePasswordSchema),
    authController.changePassword
);

// Logout
router.post('/logout', authenticate, authController.logout);

module.exports = router;
