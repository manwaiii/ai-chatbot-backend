import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import chatRoutes from "./routes/chatRoutes.js";
import { startSessionCleanup, stopSessionCleanup } from "./storage/memoryStore.js";
import { AppError } from "./utils/AppError.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(requestLogger);

if (env.isProduction) {
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          return callback(null, true);
        }

        if (env.corsAllowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new AppError("CORS origin not allowed.", 403));
      },
    })
  );
} else {
  app.use(cors());
}

app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

app.use("/api", chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

startSessionCleanup();

const server = app.listen(env.port, () => {
  console.log(`Server running on port ${env.port} in ${env.nodeEnv} mode.`);
});

function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  stopSessionCleanup();

  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forcing shutdown after timeout.");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
