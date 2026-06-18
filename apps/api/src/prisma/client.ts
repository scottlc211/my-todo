import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { env } from "../config/env";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL 未配置，无法创建 PrismaClient");
  }

  /**
   * Prisma 7 使用数据库适配器连接 PostgreSQL。
   *
   * 学习重点：
   * - prisma.config.ts 里的 datasource.url 主要给 migrate / studio 等 CLI 使用。
   * - 运行中的后端代码要通过 adapter 把 DATABASE_URL 传给 PrismaClient。
   */
  const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL
  });

  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"]
  });
}

/**
 * 统一导出 Prisma Client 实例。
 *
 * 学习重点：
 * - 后续 service 层只从这里导入 prisma，不要到处 new PrismaClient。
 * - 开发环境缓存到 globalThis，避免热更新或重复加载时创建过多数据库连接。
 */
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
