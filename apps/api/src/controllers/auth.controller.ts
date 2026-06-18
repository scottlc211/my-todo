import type { Request, Response } from "express";

import { env } from "../config/env";
import { loginUser, registerUser } from "../services/auth.service";
import { getAuthCookieOptions, getClearAuthCookieOptions } from "../utils/auth-cookie";
import { getAuthUser } from "../utils/get-auth-user";
import { loginSchema, registerSchema } from "../validators/auth.validator";

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const user = await registerUser(input);

  return res.status(201).json({
    user
  });
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const { user, token } = await loginUser(input);

  /**
   * 登录成功后把 JWT 写入 HttpOnly Cookie。
   *
   * 学习重点：
   * - 浏览器后续请求会自动带上 Cookie。
   * - 前端 JS 不需要也不应该自己保存 token 到 localStorage。
   */
  res.cookie(env.COOKIE_NAME, token, getAuthCookieOptions());

  return res.status(200).json({
    user
  });
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(env.COOKIE_NAME, getClearAuthCookieOptions());

  return res.status(200).json({
    message: "已退出登录"
  });
}

export async function me(req: Request, res: Response) {
  const user = getAuthUser(req);

  return res.status(200).json({
    user
  });
}
