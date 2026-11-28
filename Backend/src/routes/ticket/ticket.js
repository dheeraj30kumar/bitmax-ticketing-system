
import express from "express";
import * as ticketController from "../../controllers/ticket/ticket.js";
import authMiddleware from "../../middleware/auth.js";

const router = express.Router();

// Request timing middleware
router.use((req, res, next) => {
    const startTime = Date.now();

    console.log(
        `[TICKET REQUEST] ${req.method} ${req.originalUrl} started`
    );

    res.on("finish", () => {
        console.log(
            `[TICKET REQUEST] ${req.method} ${req.originalUrl} completed in ${Date.now() - startTime}ms | Status: ${res.statusCode}`
        );
    });

    next();
});

// CREATE TICKET
router.post(
    "/",
    authMiddleware,
    ticketController.createTicket
);

// GET ALL TICKETS
router.get(
    "/",
    authMiddleware,
    ticketController.getAllTickets
);

// TICKET LIFECYCLE
router.patch(
    "/:id/resolve",
    authMiddleware,
    ticketController.resolveTicket
);

router.patch(
    "/:id/reopen",
    authMiddleware,
    ticketController.reopenTicket
);

router.patch(
    "/:id/close",
    authMiddleware,
    ticketController.closeTicket
);

// ASSIGN TICKET
router.patch(
    "/:id/assign",
    authMiddleware,
    ticketController.assignTicket
);

// UPDATE TICKET STATUS
router.patch(
    "/:id/status",
    authMiddleware,
    ticketController.updateTicketStatus
);

// UPDATE TICKET DETAILS
router.put(
    "/:id",
    authMiddleware,
    ticketController.updateTicket
);

// GET TICKET BY ID
router.get(
    "/:id",
    authMiddleware,
    ticketController.getTicketById
);

export default router;
