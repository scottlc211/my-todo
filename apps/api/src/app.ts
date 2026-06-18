import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

import { env } from "./config/env";
import { errorHandler } from "./middlewares/error-handler";
import { notFoundHandler } from "./middlewares/not-found";
import { requestLogger } from "./middlewares/request-logger";
import routes from "./routes";

/**
 * 创建 Express 应用。
 *
 * 学习重点：
 * - app.ts 只负责“组装应用”：注册全局中间件、路由、错误处理。
 * - 它不直接监听端口，这样后续做测试时可以单独导入 app。
 */
export function createApp() {
  const app = express();

  /**
   * CORS 用来允许前端地址访问后端。
   * credentials: true 是为了后续登录后可以通过 Cookie 保持会话。
   */
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true
    })
  );

  // 解析 JSON 请求体，后续 POST / PATCH 接口会依赖它读取 req.body。
  app.use(express.json());

  // 解析 Cookie，后续认证中间件会从 Cookie 中读取 JWT。
  app.use(cookieParser());

  // 请求日志要尽量靠前注册，这样能记录后面绝大多数接口请求。
  app.use(requestLogger);

  // 注册业务路由。当前阶段只有 /health 和基础 /api。
  app.use(routes);

  // 404 兜底必须放在所有正常路由之后。
  app.use(notFoundHandler);

  // 统一错误处理必须放在最后，并且函数签名需要包含 4 个参数。
  app.use(errorHandler);

  return app;
}
