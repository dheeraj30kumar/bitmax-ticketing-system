import express from "express";
import * as ticketMessageController from "../../controllers/ticketMessage/ticketMessage.js";
import authMiddleware from "../../middleware/auth.js";
import upload from "../../middleware/upload.js";

const router = express.Router();

// Send a message with optional attachments
router.post(
    "/",
    authMiddleware,
    upload.array("attachments", 5),
    ticketMessageController.createMessage
);

// Get all messages of a ticket
router.get(
    "/:ticketId",
    authMiddleware,
    ticketMessageController.getTicketMessages
);

export default router;