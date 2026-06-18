# Todo / 任务管理系统

这是一个以后端学习为重点的全栈练习项目。

当前开发方式：按 `TODO.md` 的阶段逐步实现，不一次性完成所有功能。

## 当前阶段

已开始实现：

- 阶段 1：项目初始化与后端基础
- 阶段 2：PostgreSQL + Prisma 数据库建模
- 阶段 3：注册、登录、登出
- 阶段 4：认证中间件与权限隔离
- 阶段 5：分类 CRUD
- 阶段 6：任务 CRUD
- 阶段 7：搜索、筛选、分页
- 阶段 8：前端联调
- 阶段 9：可选 Docker / 部署说明

## 本机开发准备

需要先安装：

- Node.js
- pnpm

推荐 Node.js 使用 LTS 版本。当前 Prisma 7 更推荐：

- Node.js 20.19+
- Node.js 22.12+
- Node.js 24.0+

如果使用 Node.js 23.x 时遇到 Prisma 安装或运行异常，建议切换到 Node.js 22 LTS。

检查命令：

```bash
node -v
pnpm -v
```

## 启动后端

首次拉取或依赖变更后安装依赖：

```bash
pnpm install
```

复制环境变量示例：

```bash
copy .env.example .env
```

启动后端开发服务：

```bash
pnpm dev:api
```

如果本机 `3000` 端口已被占用，可以临时指定其它端口：

```powershell
$env:PORT="3010"
pnpm dev:api
```

健康检查：

```bash
curl http://localhost:3000/health
```

预期返回：

```json
{
  "status": "ok",
  "service": "my-todo-api",
  "timestamp": "..."
}
```

## PostgreSQL + Prisma

阶段 2 已接入 Prisma，并定义了：

- `User`
- `Category`
- `Task`
- `TaskStatus`
- `TaskPriority`

Prisma 相关文件：

- `apps/api/prisma/schema.prisma`：数据库模型定义。
- `apps/api/prisma.config.ts`：Prisma CLI 配置。
- `apps/api/src/prisma/client.ts`：后端运行时使用的 Prisma Client。
- `apps/api/prisma/migrations/0001_init/migration.sql`：离线生成的初始化 SQL 迁移文件。

### 环境变量

复制环境变量示例后，确认 `.env` 中包含：

```env
DATABASE_URL=postgresql://todo_user:todo_password@localhost:5432/my_todo?schema=public
```

如果你还没有安装 PostgreSQL，可以先跳过真实迁移，只学习 schema 和 SQL 文件。

### 常用 Prisma 命令

校验 schema：

```bash
pnpm prisma:validate
```

生成 Prisma Client：

```bash
pnpm prisma:generate
```

执行开发环境迁移：

```bash
pnpm db:migrate
```

打开 Prisma Studio：

```bash
pnpm db:studio
```

### migration / generate / studio 的区别

- `migrate`：把 Prisma schema 的结构变化同步到数据库，并生成迁移记录。
- `generate`：根据 Prisma schema 生成 TypeScript 查询客户端。
- `studio`：打开一个可视化页面，用来查看和编辑数据库数据。

当前数据库已连接，Prisma migration 已执行完成。

## 认证接口

阶段 3 已实现注册、登录、登出、获取当前用户。

接口列表：

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

注册请求示例：

```json
{
  "email": "demo@example.com",
  "password": "password123",
  "name": "Demo"
}
```

登录请求示例：

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

学习重点：

- 注册时后端会用 Zod 校验参数。
- 密码不会明文入库，而是使用 bcrypt 哈希后保存。
- 登录成功后后端会生成 JWT。
- JWT 会写入 HttpOnly Cookie，前端 JS 不能直接读取。
- 后续前端请求需要携带 Cookie，也就是 `credentials: "include"`。

本地调试时，如果用 PowerShell 测试 Cookie，可以先保存登录响应：

```powershell
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
  -Method Post `
  -WebSession $session `
  -ContentType "application/json" `
  -Body '{"email":"demo@example.com","password":"password123"}'

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/me" `
  -Method Get `
  -WebSession $session
```

## 分类和任务接口

认证后的接口都会通过 `requireAuth` 中间件读取 Cookie，并把当前用户挂到 `req.user`。

分类接口：

```txt
GET    /api/categories
POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id
```

任务接口：

```txt
GET    /api/tasks
POST   /api/tasks
GET    /api/tasks/:id
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

任务列表支持查询参数：

```txt
q
status
categoryId
page
pageSize
```

学习重点：

- 所有分类和任务查询都必须带当前用户的 `userId`。
- 创建任务时，如果传入 `categoryId`，后端会验证分类属于当前用户。
- 编辑任务时只允许更新白名单字段。
- 删除分类不会删除任务，只会解除任务和分类的关系。

## 前端联调

前端位于：

```txt
apps/web
```

启动前端：

```bash
pnpm dev:web
```

如果后端端口不是 `3000`，复制并修改前端环境变量：

```bash
copy apps\web\.env.example apps\web\.env
```

例如：

```env
VITE_API_URL=http://localhost:3010
```

前端已实现：

- 注册页
- 登录页
- 任务页
- 分类管理
- 任务创建 / 编辑 / 删除
- 任务状态切换
- 搜索、状态筛选、分类筛选和分页

前端表单使用：

- React Hook Form
- Zod

前端请求后端时统一携带：

```ts
credentials: "include"
```

## 后端阶段 1 学习重点

- `apps/api/src/app.ts`：创建 Express 应用，注册中间件和路由。
- `apps/api/src/server.ts`：读取端口并启动 HTTP 服务。
- `middlewares/request-logger.ts`：记录每次请求的方法、路径、状态码和耗时。
- `middlewares/error-handler.ts`：统一处理业务错误和未知错误。
- `middlewares/not-found.ts`：兜底处理不存在的接口。

更详细的后端开发文档见：

```txt
docs/backend-development.md
```

## Docker / 部署说明

Docker / Docker Compose 不是本项目当前阶段的必需验收项。  
如果本机内存不足，可以完全跳过 Docker，优先使用本地 Node.js 和后续本地 PostgreSQL 完成学习。

如果机器支持 Docker，可以尝试：

```bash
docker compose up --build
```

这会启动：

- `postgres`
- `api`
- `web`

注意：Docker 方式是可选学习内容，不作为本机必须验收项。

## VPS 生产部署注意事项

- 生产环境必须配置强随机 `JWT_SECRET`。
- `NODE_ENV=production` 时 Cookie 会自动启用 `secure`，因此需要 HTTPS。
- 可以使用 Nginx 或 Caddy 做反向代理和 HTTPS。
- PostgreSQL 数据需要配置持久化和备份。
- 生产环境变量可以参考 `.env.production.example`。
- 前端生产 API 地址可以参考 `apps/web/.env.production.example`。
