
import express from "express";
import * as ticketController from "../../controllers/ticket/ticket.js";
import authMiddleware from "../../middleware/auth.js";

const router = express.Router();

// Log ticket router requests
router.use((req, res, next) => {
    console.log("TICKET ROUTER HIT:", req.method, req.originalUrl);
    next();
});

// All ticket routes require authentication

// 1. Create ticket
router.post("/", authMiddleware, ticketController.createTicket);

// 2. Get all tickets
router.get("/", authMiddleware, ticketController.getAllTickets);

// 3. Dedicated ticket lifecycle routes
router.patch("/:id/resolve", authMiddleware, ticketController.resolveTicket);
router.patch("/:id/reopen", authMiddleware, ticketController.reopenTicket);
router.patch("/:id/close", authMiddleware, ticketController.closeTicket);

// 4. Assign ticket to agent
router.patch("/:id/assign", authMiddleware, ticketController.assignTicket);

// 5. Update ticket status (existing generic endpoint)
router.patch("/:id/status", authMiddleware, ticketController.updateTicketStatus);

// 6. Update ticket
router.put("/:id", authMiddleware, ticketController.updateTicket);

// 7. Get ticket by ID
router.get("/:id", authMiddleware, ticketController.getTicketById);

export default router;
