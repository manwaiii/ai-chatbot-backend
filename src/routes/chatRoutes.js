import { Router } from "express";

import { postChat, removeSession } from "../controllers/chatController.js";
import { chatRateLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/chat", chatRateLimiter, postChat);
router.delete("/session/:sessionId", removeSession);

export default router;
