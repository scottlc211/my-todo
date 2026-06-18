import type { PublicUser } from "../services/auth.service";

declare global {
  namespace Express {
    interface Request {
      /**
       * 当前登录用户。
       *
       * 学习重点：
       * - 这个字段由 requireAuth 中间件解析 Cookie 后挂载。
       * - 业务接口只信任 req.user，不信任前端传来的 userId。
       */
      user?: PublicUser;
    }
  }
}

export {};
