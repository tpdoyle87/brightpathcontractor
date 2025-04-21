import { Express, Request, Response } from 'express';
import { transporter, sendEmail } from './email-service';

interface ConfigStatus {
  configured: boolean;
  host: string | null;
  port: string | null;
  user: string | null;
  secure: boolean;
  errors: string[];
}

export function setupEmailTestRoutes(app: Express) {
  // Route to test email configuration
  app.get('/api/admin/email/config', async (req, res) => {
    try {
      // Check if the user is authenticated and is an admin
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }
      
      const configStatus: ConfigStatus = {
        configured: Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS),
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || '587',
        user: process.env.EMAIL_USER || null,
        secure: process.env.EMAIL_SECURE === 'true',
        errors: []
      };
      
      // Add missing variables to errors
      if (!process.env.EMAIL_USER) configStatus.errors.push('EMAIL_USER is missing');
      if (!process.env.EMAIL_PASS) configStatus.errors.push('EMAIL_PASS is missing');
      
      return res.json(configStatus);
    } catch (error) {
      console.error('Error checking email configuration:', error);
      return res.status(500).json({ error: 'Failed to check email configuration' });
    }
  });

  // Route to verify SMTP connection
  app.post('/api/admin/email/verify', async (req, res) => {
    try {
      // Check if the user is authenticated and is an admin
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }
      
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email configuration is incomplete' 
        });
      }
      
      // For Gmail, ensure we have defaults set
      if (process.env.EMAIL_USER.endsWith('@gmail.com') && !process.env.EMAIL_HOST) {
        process.env.EMAIL_HOST = 'smtp.gmail.com';
        process.env.EMAIL_PORT = '587';
        process.env.EMAIL_SECURE = 'false';
      }
      
      // Verify connection to SMTP server
      await transporter.verify();
      
      return res.json({ success: true });
    } catch (error) {
      console.error('Error verifying SMTP connection:', error);
      return res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Route to send a test email
  app.post('/api/admin/email/test', async (req, res) => {
    try {
      // Check if the user is authenticated and is an admin
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: 'Unauthorized access' });
      }
      
      const { to } = req.body;
      
      if (!to) {
        return res.status(400).json({ error: 'Recipient email is required' });
      }
      
      const success = await sendEmail({
        to,
        subject: 'BrightPath Contractors - Email Test',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
            <h1 style="color: #f59e0b; margin-bottom: 20px;">Email Test Successful</h1>
            <p>This email confirms that your email service is configured correctly.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p>
              <strong>System Information:</strong><br>
              Sent from: ${process.env.EMAIL_USER}<br>
              Server: ${process.env.EMAIL_HOST || 'smtp.gmail.com'}<br>
              Time: ${new Date().toLocaleString()}
            </p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">
              This is an automated email sent from BrightPath Contractors.
              If you did not request this test, please disregard this message.
            </p>
          </div>
        `
      });
      
      if (success) {
        return res.json({ success: true });
      } else {
        return res.status(500).json({ error: 'Failed to send email' });
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      return res.status(500).json({ error: 'Failed to send test email' });
    }
  });
}