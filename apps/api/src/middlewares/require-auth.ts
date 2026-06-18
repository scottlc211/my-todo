import type { RequestHandler } from "express";

import { env } from "../config/env";
import { getCurrentUserByToken } from "../services/auth.service";

/**
 * 登录认证中间件。
 *
 * 学习重点：
 * - 中间件位于路由处理函数之前执行。
 * - 它从 HttpOnly Cookie 中读取 JWT，验证成功后把用户挂到 req.user。
 * - 后续分类和任务接口都通过 req.user.id 做用户隔离，不能相信前端传来的 userId。
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const token = req.cookies?.[env.COOKIE_NAME] as string | undefined;
    const user = await getCurrentUserByToken(token);
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
