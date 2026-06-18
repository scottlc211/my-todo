import type { Request } from "express";

import { AppError } from "./app-error";

/**
 * 从请求中读取当前登录用户。
 *
 * 学习重点：
 * - 业务 controller 不直接解析 Cookie。
 * - Cookie/JWT 解析集中在 requireAuth 中间件中。
 */
export function getAuthUser(req: Request) {
  if (!req.user) {
    throw new AppError("未登录", 401);
  }

  return req.user;
}
