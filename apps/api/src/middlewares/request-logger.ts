import type { RequestHandler } from "express";

/**
 * 简单请求日志中间件。
 *
 * 学习重点：
 * - 中间件会按照 app.use 的注册顺序执行。
 * - res.on("finish") 会在响应发送完成后触发，所以能拿到最终 statusCode。
 */
export const requestLogger: RequestHandler = (req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
  });

  next();
};
