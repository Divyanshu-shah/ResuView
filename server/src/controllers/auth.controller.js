const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');
const catchAsync = require('../utils/catchAsync');

/**
 * @desc    Register new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const register = catchAsync(async (req, res) => {
    const { name, email, password } = req.body;

    const result = await authService.register({ name, email, password }, res);

    ApiResponse.created(res, result, 'Registration successful!');
});

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = catchAsync(async (req, res) => {
    const { email, password } = req.body;

    const result = await authService.login({ email, password }, res);

    ApiResponse.success(res, result, 'Login successful');
});

/**
 * @desc    Verify email address
 * @route   GET /api/v1/auth/verify-email/:token
 * @access  Public
 */
const verifyEmail = catchAsync(async (req, res) => {
    const user = await authService.verifyEmail(req.params.token);

    ApiResponse.success(res, { user }, 'Email verified successfully');
});

/**
 * @desc    Resend verification email
 * @route   POST /api/v1/auth/resend-verification
 * @access  Public
 */
const resendVerification = catchAsync(async (req, res) => {
    await authService.resendVerification(req.body.email);

    ApiResponse.success(res, null, 'If an account exists with this email, a verification link has been sent.');
});

/**
 * @desc    Forgot password - send reset email
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
const forgotPassword = catchAsync(async (req, res) => {
    await authService.forgotPassword(req.body.email);

    ApiResponse.success(res, null, 'If an account exists with this email, a password reset link has been sent.');
});

/**
 * @desc    Reset password with token
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = catchAsync(async (req, res) => {
    const user = await authService.resetPassword(req.params.token, req.body.password);

    ApiResponse.success(res, { user }, 'Password reset successful. You can now log in with your new password.');
});

/**
 * @desc    Change password (authenticated)
 * @route   POST /api/v1/auth/change-password
 * @access  Private
 */
const changePassword = catchAsync(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    await authService.changePassword(req.user._id, currentPassword, newPassword);

    ApiResponse.success(res, null, 'Password changed successfully');
});

/**
 * @desc    Refresh access token
 * @route   POST /api/v1/auth/refresh-token
 * @access  Public (requires refresh token cookie)
 */
const refreshToken = catchAsync(async (req, res) => {
    const token = req.cookies.refreshToken;

    const result = await authService.refreshAccessToken(token, res);

    ApiResponse.success(res, result, 'Token refreshed successfully');
});

/**
 * @desc    Logout user
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
const logout = catchAsync(async (req, res) => {
    await authService.logout(req.user._id, res);

    ApiResponse.success(res, null, 'Logged out successfully');
});

/**
 * @desc    Get current logged in user
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
const getMe = catchAsync(async (req, res) => {
    const user = await authService.getCurrentUser(req.user._id);

    ApiResponse.success(res, { user }, 'User profile retrieved');
});

module.exports = {
    register,
    login,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    changePassword,
    refreshToken,
    logout,
    getMe,
};
