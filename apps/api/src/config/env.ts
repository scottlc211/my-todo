import path from "node:path";

import dotenv from "dotenv";
import { z } from "zod";

const DEFAULT_DEV_JWT_SECRET = "dev_todo_jwt_secret_change_me_please";

/**
 * 这里同时尝试读取根目录 .env 和 apps/api/.env。
 *
 * 学习重点：
 * - 根目录 .env 适合整个 monorepo 共用。
 * - apps/api/.env 适合后端单独运行时覆盖配置。
 * - override: true 表示 api 目录下的配置优先级更高。
 */
dotenv.config({ path: path.resolve(__dirname, "../../../../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env"), override: true, quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  /**
   * DATABASE_URL 暂时不强制必填，是为了让没有安装 PostgreSQL 的时候仍能启动 /health 学习基础流程。
   * 真正创建 PrismaClient 时会再次检查，缺失会抛出更明确的错误。
   */
  DATABASE_URL: z.string().url().optional(),
  /**
   * JWT_SECRET 是签名 token 的密钥。
   * 学习阶段提供默认值方便启动；生产环境必须通过 .env 覆盖。
   */
  JWT_SECRET: z.string().min(16).default(DEFAULT_DEV_JWT_SECRET),
  JWT_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 24 * 7),
  COOKIE_NAME: z.string().min(1).default("todo_token")
}).superRefine((value, ctx) => {
  if (value.NODE_ENV === "production" && value.JWT_SECRET === DEFAULT_DEV_JWT_SECRET) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["JWT_SECRET"],
      message: "生产环境必须配置自定义 JWT_SECRET"
    });
  }
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:", parsedEnv.error.flatten().fieldErrors);
  throw new Error("Environment validation failed");
}

/**
 * 所有环境变量统一从这里导出。
 * 这样其它文件不需要直接读取 process.env，能减少拼错字段名的问题。
 */
export const env = parsedEnv.data;
