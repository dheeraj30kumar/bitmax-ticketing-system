
import express from "express";
import * as ticketActivityController from "../../controllers/ticketActivity/ticketActivity.js";
import authMiddleware from "../../middleware/auth.js";

const router = express.Router();

// Create ticket activity
router.post(
    "/",
    authMiddleware,
    ticketActivityController.createActivity
);

// Get ticket activities
router.get(
    "/:ticketId",
    authMiddleware,
    ticketActivityController.getTicketActivities
);

export default router;
