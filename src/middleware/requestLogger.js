export function requestLogger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - start;
    const ip = req.ip || req.socket?.remoteAddress || "unknown-ip";
    const logLine = [
      new Date().toISOString(),
      req.method,
      req.originalUrl,
      res.statusCode,
      `${durationMs}ms`,
      `ip=${ip}`,
    ].join(" ");

    console.log(logLine);
  });

  next();
}
