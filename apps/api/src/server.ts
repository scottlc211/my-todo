import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp();

/**
 * server.ts 负责真正启动 HTTP 服务。
 *
 * 学习重点：
 * - app.ts 负责创建应用。
 * - server.ts 负责监听端口。
 * - 这种拆分能让后续测试更方便，也让启动逻辑更集中。
 */
app.listen(env.PORT, () => {
  console.log(`API server is running on http://localhost:${env.PORT}`);
});
