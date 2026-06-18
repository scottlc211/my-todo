import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { env } from "../config/env";
import { AppError } from "../utils/app-error";

/**
 * 统一错误处理中间件。
 *
 * 学习重点：
 * - 普通路由里只需要 throw 错误或 next(error)。
 * - 最终错误会集中进入这里，统一转成前端容易处理的 JSON 格式。
 * - 生产环境不应该暴露详细 stack，避免泄漏服务内部信息。
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let statusCode = 500;
  let message = "服务器内部错误";
  let errors: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.details;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "请求参数校验失败";
    errors = error.flatten().fieldErrors;
  } else if (error instanceof Error && env.NODE_ENV !== "production") {
    message = error.message;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    message,
    ...(errors ? { errors } : {}),
    ...(env.NODE_ENV === "development" && error instanceof Error ? { stack: error.stack } : {})
  });
};
