import express from 'express';
import nodemailer from 'nodemailer';
import bodyParser from 'body-parser';

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// ---------------------------------------------------------
// 1. CONFIGURATION
// ---------------------------------------------------------
// REPLACE THESE WITH YOUR ACTUAL DETAILS
const EMAIL_USER = 'hightechgaming25@gmail.com'; 
const EMAIL_PASS = '#### #### $$$$$ $$$$$';// Gmail App Password, not login password

// ---------------------------------------------------------
// 2. NODEMAILER TRANSPORTER
// ---------------------------------------------------------
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    }
});

// ---------------------------------------------------------
// 3. API ROUTE
// ---------------------------------------------------------
app.post('/api/send-email', async (req, res) => {
    const { to, subject, message } = req.body;

    // Basic Validation
    if (!to || !subject || !message) {
        return res.status(400).json({ 
            success: false,
            error: 'Missing required fields: to, subject, or message' 
        });
    }

    try {
        // Attempt to send the email
        const info = await transporter.sendMail({
            from: `"Node App" <${EMAIL_USER}>`, 
            to: to,                             
            subject: subject,                   
            text: message,                      
            html: 
            `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; padding: 24px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #eaeaea;">
                <h2 style="color: #2563eb; margin-top: 0; font-size: 20px; border-bottom: 2px solid #f3f4f6; padding-bottom: 12px;">
                    ✨ Message From Divy
                </h2>
                <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 0;">
                    ${message} 📩
                 </p>
            </div>
            `          
        });

        console.log("✅ Email sent: %s", info.messageId);

        // Success Response
        res.status(200).json({
            success: true,
            message: 'Email sent successfully!',
            emailId: info.messageId
        });

    } catch (error) {
        console.error("❌ Error sending email:", error);
        
        // Error Response
        res.status(500).json({ 
            success: false,
            error: 'Failed to send email', 
            details: error.message 
        });
    }
});

// ---------------------------------------------------------
// 4. START SERVER
// ---------------------------------------------------------
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});