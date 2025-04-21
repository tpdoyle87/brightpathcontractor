import nodemailer from 'nodemailer';

// Check for required environment variables
const requiredEnvVars = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.warn(`Email service configuration incomplete. Missing: ${missingVars.join(', ')}`);
}

// Create transporter with SMTP configuration
export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || '',
  port: parseInt(process.env.EMAIL_PORT || '587', 10),
  secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
});

export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
}

/**
 * Send an email using the configured SMTP server
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    // Verify SMTP configuration first
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Cannot send email: SMTP configuration is incomplete');
      return false;
    }
    
    await transporter.sendMail({
      from: `"BrightPath Contractors" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      replyTo: options.replyTo || process.env.EMAIL_USER,
    });
    
    console.log('Email sent successfully');
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

// Verify SMTP connection on startup if all required environment variables are present
if (!missingVars.length) {
  transporter.verify()
    .then(() => console.log('SMTP server connection verified successfully'))
    .catch(err => console.error('SMTP server connection failed:', err));
}