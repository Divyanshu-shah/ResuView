const express = require('express');
const router = express.Router();
const { authenticate, requireVerification } = require('../middleware/auth');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const { sanitizeUser } = require('../utils/helpers');

/**
 * @desc    Get user profile
 * @route   GET /api/v1/users/profile
 * @access  Private
 */
router.get(
    '/profile',
    authenticate,
    catchAsync(async (req, res) => {
        const user = await User.findById(req.user._id);
        ApiResponse.success(res, { user: sanitizeUser(user) });
    })
);

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 * @access  Private
 */
router.put(
    '/profile',
    authenticate,
    catchAsync(async (req, res) => {
        const allowedUpdates = ['name', 'preferences'];
        const updates = {};

        for (const key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }
        }

        const user = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        });

        ApiResponse.success(res, { user: sanitizeUser(user) }, 'Profile updated successfully');
    })
);

/**
 * @desc    Delete user account
 * @route   DELETE /api/v1/users/account
 * @access  Private
 */
router.delete(
    '/account',
    authenticate,
    catchAsync(async (req, res) => {
        await User.findByIdAndDelete(req.user._id);

        res.cookie('refreshToken', '', {
            httpOnly: true,
            expires: new Date(0),
        });

        ApiResponse.success(res, null, 'Account deleted successfully');
    })
);

module.exports = router;
