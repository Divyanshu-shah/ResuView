const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');
const emailService = require('../services/email.service');

/**
 * @desc    Submit contact form
 * @route   POST /api/v1/contact
 * @access  Public
 */
const submitContact = catchAsync(async (req, res) => {
    const { name, email, subject, message } = req.body;

    // Log the contact inquiry
    logger.info(`Contact form submission from ${name} <${email}>: ${subject || 'No subject'}`);

    // Send notification email to support team
    try {
        await emailService.sendEmail({
            to: process.env.SUPPORT_EMAIL || 'support@resuview.ai',
            subject: `[Contact Form] ${subject || 'New Inquiry'} — from ${name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #39ff14;">New Contact Form Submission</h2>
                    <hr style="border-color: #e2e8f0;" />
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                    <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
                    <h3 style="margin-top: 20px;">Message:</h3>
                    <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${message}</div>
                    <hr style="border-color: #e2e8f0; margin-top: 24px;" />
                    <p style="color: #94a3b8; font-size: 12px;">Sent from ResuView Contact Form</p>
                </div>
            `,
        });
    } catch (err) {
        // Don't fail the request if email sending fails, just log it
        logger.error(`Failed to send contact notification email: ${err.message}`);
    }

    // Send confirmation email to user
    try {
        await emailService.sendEmail({
            to: email,
            subject: `We received your message — ResuView`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #39ff14;">Thanks for reaching out, ${name}!</h2>
                    <p>We've received your message and will get back to you within 24 hours.</p>
                    <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; margin-top: 16px;">
                        <p style="margin: 0; color: #64748b;"><strong>Your message:</strong></p>
                        <p style="white-space: pre-wrap; color: #334155;">${message.substring(0, 500)}</p>
                    </div>
                    <p style="margin-top: 24px;">Best regards,<br /><strong>ResuView Team</strong></p>
                </div>
            `,
        });
    } catch (err) {
        logger.error(`Failed to send contact confirmation email: ${err.message}`);
    }

    ApiResponse.success(res, null, 'Message sent successfully! We\'ll get back to you soon.');
});

module.exports = { submitContact };
