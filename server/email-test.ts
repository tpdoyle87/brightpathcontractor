import type { Express } from "express";
import { transporter, sendEmail } from "./email-service";

interface ConfigStatus {
  configured: boolean;
  host: string | null;
  port: string | null;
  user: string | null;
  secure: boolean;
  errors: string[];
}

export function setupEmailTestRoutes(app: Express) {
  // Route to check SMTP configuration
  app.get("/api/admin/email/config", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      // Check if SMTP is properly configured
      const configStatus: ConfigStatus = {
        configured: Boolean(process.env.EMAIL_HOST && 
                           process.env.EMAIL_PORT && 
                           process.env.EMAIL_USER && 
                           process.env.EMAIL_PASS),
        host: process.env.EMAIL_HOST || null,
        port: process.env.EMAIL_PORT || null,
        user: process.env.EMAIL_USER ? 
              `${process.env.EMAIL_USER.slice(0, 3)}...${process.env.EMAIL_USER.split('@')[1] || ''}` : 
              null,
        secure: process.env.EMAIL_SECURE === 'true',
        errors: []
      };
      
      if (!configStatus.configured) {
        const missingVars: string[] = [];
        if (!process.env.EMAIL_HOST) missingVars.push('EMAIL_HOST');
        if (!process.env.EMAIL_PORT) missingVars.push('EMAIL_PORT');
        if (!process.env.EMAIL_USER) missingVars.push('EMAIL_USER');
        if (!process.env.EMAIL_PASS) missingVars.push('EMAIL_PASS');
        
        configStatus.errors.push(`Missing required environment variables: ${missingVars.join(', ')}`);
      }
      
      res.json(configStatus);
    } catch (error) {
      console.error("Error checking email config:", error);
      res.status(500).json({ error: "Failed to check email configuration" });
    }
  });
  
  // Route to verify SMTP connection
  app.post("/api/admin/email/verify", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      try {
        await transporter.verify();
        res.json({ success: true, message: "SMTP connection verified successfully" });
      } catch (err) {
        const error = err as Error;
        console.error("SMTP verification error:", error);
        res.status(500).json({ 
          success: false, 
          message: "Failed to verify SMTP connection", 
          error: error.message 
        });
      }
    } catch (error) {
      console.error("Error verifying email:", error);
      res.status(500).json({ error: "Failed to verify email configuration" });
    }
  });
  
  // Route to send a test email
  app.post("/api/admin/email/test", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const { to } = req.body;
      if (!to) {
        return res.status(400).json({ error: "Recipient email is required" });
      }
      
      try {
        const result = await sendEmail({
          to,
          subject: "BrightPath Contractors - Test Email",
          html: `
            <h2>SMTP Configuration Test</h2>
            <p>This is a test email from BrightPath Contractors to verify that your SMTP configuration is working correctly.</p>
            <p>If you received this email, your email service is properly configured!</p>
            <hr>
            <p><small>Sent: ${new Date().toISOString()}</small></p>
          `
        });
        
        if (result) {
          res.json({ success: true, message: "Test email sent successfully" });
        } else {
          res.status(500).json({ 
            success: false, 
            message: "Failed to send test email. Check server logs for details." 
          });
        }
      } catch (err) {
        const error = err as Error;
        console.error("Test email error:", error);
        res.status(500).json({ 
          success: false, 
          message: "Failed to send test email", 
          error: error.message 
        });
      }
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({ error: "Failed to send test email" });
    }
  });
  
  // Route to update email configuration
  app.post("/api/admin/email/config", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const { host, port, user, pass, secure } = req.body;
      
      if (!host || !port || !user || !pass) {
        return res.status(400).json({ 
          error: "Missing required configuration parameters",
          missingFields: [
            !host ? 'host' : null,
            !port ? 'port' : null,
            !user ? 'user' : null,
            !pass ? 'pass' : null
          ].filter(Boolean)
        });
      }
      
      // Update environment variables
      process.env.EMAIL_HOST = host;
      process.env.EMAIL_PORT = port.toString();
      process.env.EMAIL_USER = user;
      process.env.EMAIL_PASS = pass;
      process.env.EMAIL_SECURE = secure ? 'true' : 'false';
      
      // Create a new transporter with updated config
      try {
        await transporter.verify();
        res.json({ 
          success: true, 
          message: "SMTP configuration updated successfully and connection verified" 
        });
      } catch (err) {
        const error = err as Error;
        console.error("SMTP verification error after update:", error);
        res.status(500).json({ 
          success: false, 
          message: "SMTP configuration updated but connection verification failed", 
          error: error.message 
        });
      }
    } catch (error) {
      console.error("Error updating email config:", error);
      res.status(500).json({ error: "Failed to update email configuration" });
    }
  });
}