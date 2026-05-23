import dotenv from "dotenv";

dotenv.config();

function toNumber(value, fallback, name) {
  if (value === undefined || value === "") {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${name}. It must be a positive number.`);
  }

  return parsed;
}

function parseCorsOrigins(value, nodeEnv) {
  if (!value || !value.trim()) {
    return nodeEnv === "production" ? [] : ["*"];
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const requiredVars = ["OPENAI_API_KEY"];

requiredVars.forEach((name) => {
  if (!process.env[name] || !process.env[name].trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
});

const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: toNumber(process.env.PORT, 3000, "PORT"),
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  maxHistoryMessages: toNumber(
    process.env.MAX_HISTORY_MESSAGES,
    20,
    "MAX_HISTORY_MESSAGES"
  ),
  sessionTtlMs: toNumber(process.env.SESSION_TTL_MS, 60 * 60 * 1000, "SESSION_TTL_MS"),
  sessionCleanupIntervalMs: toNumber(
    process.env.SESSION_CLEANUP_INTERVAL_MS,
    5 * 60 * 1000,
    "SESSION_CLEANUP_INTERVAL_MS"
  ),
  rateLimitWindowMs: toNumber(
    process.env.RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000,
    "RATE_LIMIT_WINDOW_MS"
  ),
  rateLimitMaxRequests: toNumber(
    process.env.RATE_LIMIT_MAX_REQUESTS,
    50,
    "RATE_LIMIT_MAX_REQUESTS"
  ),
  corsAllowedOrigins: parseCorsOrigins(process.env.CORS_ALLOWED_ORIGINS, nodeEnv),
};
