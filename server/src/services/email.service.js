const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Email service for sending transactional emails
 */
class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: config.smtp.host,
            port: config.smtp.port,
            secure: config.smtp.port === 465,
            auth: {
                user: config.smtp.user,
                pass: config.smtp.pass,
            },
        });
    }

    /**
     * Send email
     */
    async sendEmail({ to, subject, html, text }) {
        try {
            const mailOptions = {
                from: `"ResuView" <${config.smtp.user}>`,
                to,
                subject,
                html,
                text,
            };

            const info = await this.transporter.sendMail(mailOptions);
            logger.info(`Email sent: ${info.messageId} to ${to}`);
            return info;
        } catch (error) {
            logger.error(`Email send failed: ${error.message}`);
            // Don't throw — email failure shouldn't crash the request
            return null;
        }
    }

    /**
     * Send email verification email
     */
    async sendVerificationEmail(user, verificationToken) {
        const verificationUrl = `${config.clientUrl}/verify-email/${verificationToken}`;

        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f0f23; color: #e0e0e0; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
          .card { background: linear-gradient(135deg, #1a1a3e 0%, #16162e 100%); border-radius: 16px; padding: 40px; border: 1px solid rgba(57, 255, 20, 0.2); }
          .logo { font-size: 28px; font-weight: 700; color: #39ff14; text-align: center; margin-bottom: 32px; }
          .logo span { color: #34d399; }
          h1 { color: #f0f0f0; font-size: 24px; margin-bottom: 16px; }
          p { color: #a0a0b8; line-height: 1.6; font-size: 16px; }
          .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #2ee60e, #39ff14); color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; margin: 24px 0; transition: opacity 0.2s; }
          .btn:hover { opacity: 0.9; }
          .footer { text-align: center; margin-top: 32px; color: #666; font-size: 14px; }
          .url { word-break: break-all; color: #39ff14; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="card">
            <div class="logo">Resu<span>View</span></div>
            <h1>Verify Your Email</h1>
            <p>Hi ${user.name},</p>
            <p>Welcome to ResuView! Please verify your email address to get started with AI-powered interview preparation.</p>
            <div style="text-align: center;">
              <a href="${verificationUrl}" class="btn">Verify Email Address</a>
            </div>
            <p>Or copy and paste this link in your browser:</p>
            <p class="url">${verificationUrl}</p>
            <p>This link expires in 24 hours.</p>
          </div>
          <div class="footer">
            <p>If you didn't create an account, you can safely ignore this email.</p>
            <p>&copy; ${new Date().getFullYear()} ResuView. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

        return this.sendEmail({
            to: user.email,
            subject: 'Verify Your Email - ResuView',
            html,
            text: `Hi ${user.name}, Verify your email by visiting: ${verificationUrl}. This link expires in 24 hours.`,
        });
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(user, resetToken) {
        const resetUrl = `${config.clientUrl}/reset-password/${resetToken}`;

        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f0f23; color: #e0e0e0; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
          .card { background: linear-gradient(135deg, #1a1a3e 0%, #16162e 100%); border-radius: 16px; padding: 40px; border: 1px solid rgba(57, 255, 20, 0.2); }
          .logo { font-size: 28px; font-weight: 700; color: #39ff14; text-align: center; margin-bottom: 32px; }
          .logo span { color: #34d399; }
          h1 { color: #f0f0f0; font-size: 24px; margin-bottom: 16px; }
          p { color: #a0a0b8; line-height: 1.6; font-size: 16px; }
          .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #ef4444, #f97316); color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; margin: 24px 0; }
          .footer { text-align: center; margin-top: 32px; color: #666; font-size: 14px; }
          .url { word-break: break-all; color: #39ff14; font-size: 14px; }
          .warning { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); padding: 16px; border-radius: 8px; margin: 16px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="card">
            <div class="logo">Interview<span>Craft</span> AI</div>
            <h1>Reset Your Password</h1>
            <p>Hi ${user.name},</p>
            <p>We received a request to reset your password. Click the button below to choose a new password:</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="btn">Reset Password</a>
            </div>
            <p>Or copy and paste this link in your browser:</p>
            <p class="url">${resetUrl}</p>
            <div class="warning">
              <p style="margin: 0; color: #fca5a5;">⚠️ This link expires in 1 hour. If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
            </div>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ResuView. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

        return this.sendEmail({
            to: user.email,
            subject: 'Password Reset - ResuView',
            html,
            text: `Hi ${user.name}, Reset your password by visiting: ${resetUrl}. This link expires in 1 hour. If you didn't request this, ignore this email.`,
        });
    }

    /**
     * Send welcome email after verification
     */
    async sendWelcomeEmail(user) {
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0f0f23; color: #e0e0e0; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
          .card { background: linear-gradient(135deg, #1a1a3e 0%, #16162e 100%); border-radius: 16px; padding: 40px; border: 1px solid rgba(57, 255, 20, 0.2); }
          .logo { font-size: 28px; font-weight: 700; color: #39ff14; text-align: center; margin-bottom: 32px; }
          .logo span { color: #34d399; }
          h1 { color: #f0f0f0; font-size: 24px; margin-bottom: 16px; }
          p { color: #a0a0b8; line-height: 1.6; font-size: 16px; }
          .feature { display: flex; align-items: flex-start; margin: 12px 0; }
          .feature-icon { font-size: 20px; margin-right: 12px; }
          .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #2ee60e, #39ff14); color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px; margin: 24px 0; }
          .footer { text-align: center; margin-top: 32px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="card">
            <div class="logo">Resu<span>View</span></div>
            <h1>🎉 Welcome to ResuView!</h1>
            <p>Hi ${user.name},</p>
            <p>Your email has been verified! You now have full access to all features:</p>
            <div class="feature"><span class="feature-icon">📄</span><p><strong>AI Resume Builder</strong> — Create ATS-optimized resumes with AI assistance</p></div>
            <div class="feature"><span class="feature-icon">🎤</span><p><strong>Interview Simulator</strong> — Practice with AI interviewers in multiple modes</p></div>
            <div class="feature"><span class="feature-icon">📊</span><p><strong>Analytics Dashboard</strong> — Track your progress and identify improvement areas</p></div>
            <div style="text-align: center;">
              <a href="${config.clientUrl}/dashboard" class="btn">Go to Dashboard</a>
            </div>
            <p>Start by building your first resume or jumping into a mock interview!</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} ResuView. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

        return this.sendEmail({
            to: user.email,
            subject: 'Welcome to ResuView! 🎉',
            html,
            text: `Hi ${user.name}, Welcome to ResuView! Your email has been verified. Visit ${config.clientUrl}/dashboard to get started.`,
        });
    }
}

module.exports = new EmailService();
