import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import userRoutes from "./routes/user/user.js";
import authRoutes from "./routes/auth/auth.js";
import ticketRoutes from "./routes/ticket/ticket.js";
import categoryRoutes from "./routes/category/category.js";
import ticketMessageRoutes from "./routes/ticketMessage/ticketMessage.js";
import ticketActivityRoutes from "./routes/ticketActivity/ticketActivity.js";
import dashboardRoutes from "./routes/dashboard/dashboard.js";
import inboundEmailTestRoutes from "./routes/email/inboundEmailTest.js";
import notificationRoutes from "./routes/notification/notification.js";

dotenv.config();
console.log("EMAIL_USER loaded:", !!process.env.EMAIL_USER);
console.log("EMAIL_PASS loaded:", !!process.env.EMAIL_PASS);
console.log("EMAIL_FROM loaded:", !!process.env.EMAIL_FROM);
const { default: sendEmail } = await import("./service/email/email.js");
// Test Gmail IMAP connection
const { verifyImapConnection } = await import("./service/email/imap.js");

try {
    await verifyImapConnection();
} catch (error) {
    console.error("IMAP verification failed:", error.message);
    console.error("IMAP error code:", error.code);
    console.error("IMAP response:", error.response);
}

const app = express();
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
    })
);
// Start automatic inbound email polling
const { pollIncomingEmails } = await import(
    "./service/email/emailPoller.js"
);

// Check Gmail every 30 seconds
setInterval(() => {
    pollIncomingEmails();
}, 30 * 1000);

// Run the first check after server startup
pollIncomingEmails();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoutes);
// User routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tickets", ticketRoutes);
app.get("/test-ticket-route", (req, res) => {
    res.json({
        success: true,
        message: "Ticket route is mounted correctly"
    });
});
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/ticket-messages", ticketMessageRoutes);
app.use("/api/v1/ticket-activities", ticketActivityRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/email", inboundEmailTestRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// HEALTH CHECK API
app.get("/health", async (req, res) => {
    try {
        const mongoose = await import("mongoose");

        const dbState = mongoose.default.connection.readyState;

        const databaseConnected = dbState === 1;

        return res.status(databaseConnected ? 200 : 503).json({
            success: databaseConnected,
            message: databaseConnected
                ? "BitMax API and database are healthy"
                : "Database connection is unavailable",
            server: "running",
            database: databaseConnected ? "connected" : "disconnected",
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        return res.status(503).json({
            success: false,
            message: "Health check failed",
            error: error.message
        });
    }
});

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BitMax Ticketing API is running"
    });
});
// TEMPORARY EMAIL TEST API
app.post("/api/v1/test-email", async (req, res, next) => {
    try {
        const { to } = req.body;

        if (!to) {
            return res.status(400).json({
                success: false,
                message: "Recipient email is required",
            });
        }

        const result = await sendEmail({
            to,
            subject: "BitMax Ticketing System - Email Test",
            text: "Your email integration is working successfully!",
            html: `
                <h2>BitMax Ticketing System</h2>
                <p>Your email integration is working successfully!</p>
                <p>This is a test email from your ticketing application.</p>
            `,
        });

        return res.status(200).json({
            success: true,
            message: "Test email sent successfully",
            messageId: result.messageId,
        });
    } catch (error) {
        next(error);
    }
});

// GLOBAL ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
    console.error("GLOBAL ERROR:", err);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();