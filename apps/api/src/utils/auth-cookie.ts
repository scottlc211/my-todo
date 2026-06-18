import type { CookieOptions } from "express";

import { env } from "../config/env";

function getBaseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/"
  };
}

/**
 * 登录成功时写入 Cookie 的配置。
 *
 * 学习重点：
 * - httpOnly: true 表示前端 JS 不能通过 document.cookie 读取 token。
 * - sameSite: "lax" 可以降低一部分 CSRF 风险，同时不影响普通页面跳转。
 * - secure 生产环境开启后，Cookie 只会通过 HTTPS 发送。
 */
export function getAuthCookieOptions(): CookieOptions {
  return {
    ...getBaseCookieOptions(),
    maxAge: env.JWT_EXPIRES_IN_SECONDS * 1000
  };
}

/**
 * 登出时清理 Cookie 的配置。
 * clearCookie 必须使用和 set cookie 时兼容的 path / sameSite / secure。
 */
export function getClearAuthCookieOptions(): CookieOptions {
  return getBaseCookieOptions();
}
