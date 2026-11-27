
import express from "express";
import * as dashboardController from "../../controllers/dashboard/dashboard.js";
import authMiddleware from "../../middleware/auth.js";

const router = express.Router();

// All dashboard routes require authentication

// GET dashboard summary
router.get(
    "/summary",
    authMiddleware,
    dashboardController.getDashboardSummary
);

export default router;
