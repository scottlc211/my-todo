import type { Request, Response } from "express";

/**
 * 健康检查接口。
 *
 * 学习重点：
 * - controller 负责处理 HTTP 层的输入输出。
 * - 当前接口没有复杂业务，所以直接返回服务状态即可。
 */
export function getHealth(_req: Request, res: Response) {
  return res.status(200).json({
    status: "ok",
    service: "my-todo-api",
    timestamp: new Date().toISOString()
  });
}
