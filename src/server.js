import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import chatRoutes from "./routes/chatRoutes.js";
import { startSessionCleanup } from "./storage/memoryStore.js";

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

        return callback(new Error("CORS origin not allowed."));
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

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port} in ${env.nodeEnv} mode.`);
});
