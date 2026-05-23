import { v4 as uuidv4, validate as isUuid } from "uuid";

import { generateChatReply } from "../services/openaiService.js";
import {
  appendMessage,
  deleteSession,
  getOrCreateSession,
  getSessionHistory,
} from "../storage/memoryStore.js";
import { AppError } from "../utils/AppError.js";

export async function postChat(req, res, next) {
  try {
    const { message, sessionId: inputSessionId } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      throw new AppError("Missing message. Please provide a non-empty message.", 400);
    }

    if (inputSessionId && !isUuid(inputSessionId)) {
      throw new AppError("Invalid sessionId format. Expected UUID.", 400);
    }

    const sessionId = inputSessionId || uuidv4();

    getOrCreateSession(sessionId);
    appendMessage(sessionId, {
      role: "user",
      content: message.trim(),
    });

    const history = getSessionHistory(sessionId);
    const reply = await generateChatReply(history);

    appendMessage(sessionId, {
      role: "assistant",
      content: reply,
    });

    return res.status(200).json({
      sessionId,
      reply,
    });
  } catch (error) {
    return next(error);
  }
}

export async function removeSession(req, res, next) {
  try {
    const { sessionId } = req.params;

    if (!sessionId || !isUuid(sessionId)) {
      throw new AppError("Invalid sessionId format. Expected UUID.", 400);
    }

    const removed = deleteSession(sessionId);
    if (!removed) {
      throw new AppError("Session not found.", 404);
    }

    return res.status(200).json({
      success: true,
      message: "Session deleted successfully.",
      sessionId,
    });
  } catch (error) {
    return next(error);
  }
}
