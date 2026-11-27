import express from "express";
import authMiddleware from "../../middleware/auth.js";
import { testInboundEmail } from "../../controllers/email/inboundEmailTest.js";

const router = express.Router();

router.post("/test-inbound", authMiddleware, testInboundEmail);

export default router;