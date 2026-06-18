import path from "node:path";

import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

/**
 * Prisma CLI 专用配置。
 *
 * 学习重点：
 * - Prisma 7 不再把数据库连接 url 写在 schema.prisma 的 datasource 里。
 * - migrate / generate / studio 这类 CLI 命令会读取这里的 datasource.url。
 * - 这里和 src/config/env.ts 一样，同时支持根目录 .env 和 apps/api/.env。
 */
dotenv.config({ path: path.resolve(__dirname, "../../.env"), quiet: true });
dotenv.config({ path: path.resolve(__dirname, ".env"), override: true, quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations"
  },
  datasource: {
    url: env("DATABASE_URL")
  }
});
