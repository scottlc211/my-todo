import type { RequestHandler } from "express";

import { AppError } from "../utils/app-error";

/**
 * 404 兜底中间件。
 *
 * 学习重点：
 * - 如果请求没有命中任何业务路由，就会走到这里。
 * - 这里不直接 res.json，而是交给统一错误处理中间件，保证错误响应格式一致。
 */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(`接口不存在：${req.method} ${req.originalUrl}`, 404));
};
