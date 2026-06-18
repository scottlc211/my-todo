/**
 * 业务错误类。
 *
 * 学习重点：
 * - throw new AppError("...", 400) 可以表达“这是我们预期内的业务错误”。
 * - 统一错误处理中间件会根据 statusCode 返回对应 HTTP 状态码。
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
