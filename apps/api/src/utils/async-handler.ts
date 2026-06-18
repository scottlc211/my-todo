import type { NextFunction, Request, RequestHandler, Response } from "express";

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/**
 * 包装异步 controller。
 *
 * 学习重点：
 * - controller 里 throw 的错误会被 catch 后交给 next(error)。
 * - 最终 error-handler 会统一把错误转换成 JSON 响应。
 */
export function asyncHandler(handler: AsyncRequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
