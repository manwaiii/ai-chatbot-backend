import { env } from "../config/env.js";

const sessions = new Map();
let cleanupTimer = null;

function trimMessages(messages) {
  if (messages.length <= env.maxHistoryMessages) {
    return messages;
  }

  return messages.slice(messages.length - env.maxHistoryMessages);
}

export function getOrCreateSession(sessionId) {
  const now = Date.now();

  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      messages: [],
      lastActiveAt: now,
    });
  }

  const session = sessions.get(sessionId);
  session.lastActiveAt = now;

  return session;
}

export function appendMessage(sessionId, message) {
  const session = getOrCreateSession(sessionId);
  session.messages.push(message);
  session.messages = trimMessages(session.messages);
  session.lastActiveAt = Date.now();

  return session.messages;
}

export function getSessionHistory(sessionId) {
  const session = sessions.get(sessionId);
  if (!session) {
    return [];
  }

  session.lastActiveAt = Date.now();
  return session.messages;
}

export function deleteSession(sessionId) {
  return sessions.delete(sessionId);
}

export function cleanupExpiredSessions() {
  const now = Date.now();
  let deletedCount = 0;

  for (const [sessionId, session] of sessions.entries()) {
    if (now - session.lastActiveAt > env.sessionTtlMs) {
      sessions.delete(sessionId);
      deletedCount += 1;
    }
  }

  return deletedCount;
}

export function startSessionCleanup() {
  if (cleanupTimer) {
    return;
  }

  cleanupTimer = setInterval(() => {
    const deleted = cleanupExpiredSessions();
    if (deleted > 0) {
      console.log(`Session cleanup removed ${deleted} stale session(s).`);
    }
  }, env.sessionCleanupIntervalMs);

  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }
}

export function stopSessionCleanup() {
  if (!cleanupTimer) {
    return;
  }

  clearInterval(cleanupTimer);
  cleanupTimer = null;
}

export function getSessionCount() {
  return sessions.size;
}
