const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const { sanitizeUser } = require('../utils/helpers');
const emailService = require('./email.service');
const logger = require('../utils/logger');

class AuthService {
    /**
     * Generate JWT access token
     */
    generateAccessToken(userId) {
        return jwt.sign({ id: userId }, config.jwt.secret, {
            expiresIn: config.jwt.expire,
        });
    }

    /**
     * Generate JWT refresh token
     */
    generateRefreshToken(userId) {
        return jwt.sign({ id: userId }, config.jwt.refreshSecret, {
            expiresIn: config.jwt.refreshExpire,
        });
    }

    /**
     * Generate both tokens and set refresh token cookie
     */
    async generateTokens(user, res) {
        const accessToken = this.generateAccessToken(user._id);
        const refreshToken = this.generateRefreshToken(user._id);

        // Save refresh token to database
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });

        // Set refresh token in HTTP-only cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: config.isProd,
            sameSite: config.isProd ? 'strict' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            path: '/',
        });

        return { accessToken, refreshToken };
    }

    /**
     * Register new user
     */
    async register({ name, email, password }, res) {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw ApiError.conflict('An account with this email already exists');
        }

        // Create user (auto-verified)
        const user = await User.create({ name, email, password, isVerified: true });

        // Generate tokens
        const { accessToken } = await this.generateTokens(user, res);

        logger.info(`New user registered: ${email}`);

        return {
            user: sanitizeUser(user),
            accessToken,
        };
    }

    /**
     * Login user
     */
    async login({ email, password }, res) {
        // Find user with password field
        const user = await User.findOne({ email }).select('+password +refreshToken +loginAttempts +lockUntil');

        if (!user) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        // Check if account is locked
        if (user.isLocked()) {
            throw ApiError.tooManyRequests(
                'Account temporarily locked due to too many failed attempts. Please try again later.'
            );
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            await user.incrementLoginAttempts();
            throw ApiError.unauthorized('Invalid email or password');
        }

        // Reset login attempts on successful login
        await user.resetLoginAttempts();

        // Generate tokens
        const { accessToken } = await this.generateTokens(user, res);

        return {
            user: sanitizeUser(user),
            accessToken,
        };
    }

    /**
     * Verify email
     */
    async verifyEmail(token) {
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpires: { $gt: Date.now() },
        }).select('+emailVerificationToken +emailVerificationExpires');

        if (!user) {
            throw ApiError.badRequest('Invalid or expired verification token');
        }

        user.isVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save({ validateBeforeSave: false });

        // Send welcome email
        await emailService.sendWelcomeEmail(user);

        logger.info(`Email verified: ${user.email}`);

        return sanitizeUser(user);
    }

    /**
     * Resend verification email
     */
    async resendVerification(email) {
        const user = await User.findOne({ email });

        if (!user) {
            // Don't reveal if email exists
            return;
        }

        if (user.isVerified) {
            throw ApiError.badRequest('Email is already verified');
        }

        const verificationToken = user.createEmailVerificationToken();
        await user.save({ validateBeforeSave: false });

        await emailService.sendVerificationEmail(user, verificationToken);

        logger.info(`Verification email resent: ${email}`);
    }

    /**
     * Forgot password
     */
    async forgotPassword(email) {
        const user = await User.findOne({ email });

        // Don't reveal if email exists (security)
        if (!user) {
            return;
        }

        const resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });

        await emailService.sendPasswordResetEmail(user, resetToken);

        logger.info(`Password reset requested: ${email}`);
    }

    /**
     * Reset password
     */
    async resetPassword(token, newPassword) {
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() },
        }).select('+passwordResetToken +passwordResetExpires');

        if (!user) {
            throw ApiError.badRequest('Invalid or expired reset token');
        }

        user.password = newPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        user.refreshToken = undefined; // Invalidate all sessions
        await user.save();

        logger.info(`Password reset completed: ${user.email}`);

        return sanitizeUser(user);
    }

    /**
     * Change password (authenticated)
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findById(userId).select('+password');

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const isPasswordValid = await user.comparePassword(currentPassword);
        if (!isPasswordValid) {
            throw ApiError.unauthorized('Current password is incorrect');
        }

        user.password = newPassword;
        user.refreshToken = undefined; // Invalidate all sessions
        await user.save();

        logger.info(`Password changed: ${user.email}`);

        return sanitizeUser(user);
    }

    /**
     * Refresh access token
     */
    async refreshAccessToken(refreshToken, res) {
        if (!refreshToken) {
            throw ApiError.unauthorized('No refresh token provided');
        }

        // Verify refresh token
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
        } catch (error) {
            throw ApiError.unauthorized('Invalid or expired refresh token');
        }

        // Find user and verify stored refresh token matches
        const user = await User.findById(decoded.id).select('+refreshToken');
        if (!user || user.refreshToken !== refreshToken) {
            throw ApiError.unauthorized('Invalid refresh token — possible token reuse detected');
        }

        // Token rotation: generate new tokens
        const { accessToken } = await this.generateTokens(user, res);

        return {
            user: sanitizeUser(user),
            accessToken,
        };
    }

    /**
     * Logout user
     */
    async logout(userId, res) {
        await User.findByIdAndUpdate(userId, { refreshToken: undefined });

        res.cookie('refreshToken', '', {
            httpOnly: true,
            secure: config.isProd,
            sameSite: config.isProd ? 'strict' : 'lax',
            expires: new Date(0),
            path: '/',
        });

        logger.info(`User logged out: ${userId}`);
    }

    /**
     * Get current user
     */
    async getCurrentUser(userId) {
        const user = await User.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }
        return sanitizeUser(user);
    }
}

module.exports = new AuthService();
