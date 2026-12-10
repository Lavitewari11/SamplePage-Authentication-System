const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");

const connectDB = require("./Db");
const User = require("./models/User");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();


// ==========================
// Nodemailer Configuration
// ==========================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Verify Nodemailer transporter connection
transporter.verify((error, success) => {
    if (error) {
        console.error("Nodemailer Configuration Error:", error.message);
    } else {
        console.log("Nodemailer Transporter ready to send emails!");
    }
});


// ==========================
// REGISTER
// ==========================

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = new User({
            name,
            email,
            password: hashedPassword,
        });

        // Save to MongoDB
        await user.save();

        // Send registration email
        try {
            await transporter.sendMail({
                from: `"${process.env.EMAIL_USER}" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: "🎉 Welcome to SamplePage - Registration Successful",
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #2563eb;">Welcome, ${name}!</h2>
                        <p>Thank you for registering on <strong>SamplePage</strong>.</p>
                        <p>Your account has been created successfully with the email: <strong>${email}</strong>.</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                        <p style="font-size: 12px; color: #777;">If you did not register for this account, please ignore this email.</p>
                    </div>
                `,
            });

            console.log(`Registration confirmation email sent to ${email}`);
        } catch (emailError) {
            console.error("Email sending failed:", emailError.message);
        }

        res.status(201).json({
            message: "Registration successful! Welcome email sent.",
        });

    } catch (error) {
        console.error("Register Error:", error);

        res.status(500).json({
            message: "Server error",
        });
    }
});


// ==========================
// DIRECT EMAIL SENDER
// ==========================

app.post("/api/send-email", async (req, res) => {
    try {
        const { to, subject, message } = req.body;

        if (!to || !subject || !message) {
            return res.status(400).json({
                message: "Recipient email (to), subject, and message are required.",
            });
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: to,
            subject: subject,
            text: message,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #111827;">
                    <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; background: #ffffff;">
                        <h3 style="color: #2563eb; margin-top: 0;">${subject}</h3>
                        <div style="white-space: pre-wrap; background: #f9fafb; padding: 16px; border-radius: 8px; font-size: 15px;">${message}</div>
                        <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">Sent via Nodemailer Mailer Service</p>
                    </div>
                </div>
            `,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${to}. Message ID: ${info.messageId}`);

        res.status(200).json({
            message: `Email successfully sent to ${to}!`,
            messageId: info.messageId,
        });

    } catch (error) {
        console.error("Send Email Error:", error.message);

        res.status(500).json({
            message: `Failed to send email: ${error.message}`,
        });
    }
});


// ==========================
// LOGIN
// ==========================

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        res.status(200).json({
            message: "Login successful",
            user: {
                name: user.name,
                email: user.email,
            },
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error",
        });
    }
});


// ==========================
// SERVER
// ==========================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});