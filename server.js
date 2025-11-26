const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// ---------------------------------------------------------
// 1. CONFIGURATION (In production, use .env file)
// ---------------------------------------------------------
// REPLACE THESE WITH YOUR ACTUAL DETAILS
const MONGO_URI = 'mongodb://localhost:27017/emailDB'; // Make sure MongoDB is running
const EMAIL_USER = 'hightechgaming25@gmail.com'; 
const EMAIL_PASS = '#### #### $$$$$ $$$$$'; // NOTE: For Gmail, generate an "App Password", don't use your login password.

// ---------------------------------------------------------
// 2. DATABASE CONNECTION (MongoDB)
// ---------------------------------------------------------
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// ---------------------------------------------------------
// 3. MODEL (The Structure)
// ---------------------------------------------------------
const emailSchema = new mongoose.Schema({
    to: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, default: 'pending' }, // success or failed
    sentAt: { type: Date, default: Date.now }
});

const EmailLog = mongoose.model('EmailLog', emailSchema);

// ---------------------------------------------------------
// 4. NODEMAILER TRANSPORTER
// ---------------------------------------------------------
const transporter = nodemailer.createTransport({
    service: 'gmail', // You can use 'hotmail', 'yahoo', etc.
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    }
});

// ---------------------------------------------------------
// 5. CONTROLLER (The Logic)
// ---------------------------------------------------------
const sendEmailController = async (req, res) => {
    const { to, subject, message } = req.body;

    // Basic Validation
    if (!to || !subject || !message) {
        return res.status(400).json({ error: 'Please provide to, subject, and message' });
    }

    try {
        // Step 1: Attempt to send the email
        const info = await transporter.sendMail({
            from: `"Node App" <${EMAIL_USER}>`, // Sender address
            to: to,                             // Receiver address
            subject: subject,                   // Subject line
            text: message,                      // Plain text body
            html: `<p>${message}</p>`           // HTML body
        });

        console.log("Message sent: %s", info.messageId);

        // Step 2: Save success log to MongoDB
        const newEmailLog = new EmailLog({
            to,
            subject,
            message,
            status: 'success'
        });
        await newEmailLog.save();

        // Step 3: Send Response
        res.status(200).json({
            message: 'Email sent successfully!',
            emailId: info.messageId,
            dbRecord: newEmailLog
        });

    } catch (error) {
        console.error("Error sending email:", error);

        // Save failure log to MongoDB
        const failedLog = new EmailLog({
            to,
            subject,
            message,
            status: 'failed'
        });
        await failedLog.save();

        res.status(500).json({ 
            error: 'Failed to send email', 
            details: error.message 
        });
    }
};

// ---------------------------------------------------------
// 6. ROUTES
// ---------------------------------------------------------
// route: POST http://localhost:3000/api/send-email
app.post('/api/send-email', sendEmailController);

// ---------------------------------------------------------
// 7. START SERVER
// ---------------------------------------------------------
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});