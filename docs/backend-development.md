# Todo 后端开发文档

本文档主要面向后端学习，按“项目结构 → 请求生命周期 → 数据库 → 认证 → 业务接口 → 调试验证 → 后续扩展”的顺序说明。

## 1. 后端技术栈

后端位于：

```txt
apps/api
```

核心技术：

- Express：HTTP 服务和路由。
- TypeScript：类型约束。
- PostgreSQL：关系型数据库。
- Prisma：ORM 和 migration。
- Zod：请求参数校验。
- bcryptjs：密码 bcrypt 哈希和比对。
- jsonwebtoken：JWT 签发和验证。
- HttpOnly Cookie：保存登录态。

运行脚本：

```bash
pnpm dev:api        # 开发模式启动后端
pnpm check:api      # TypeScript 类型检查
pnpm build:api      # 构建后端
pnpm start:api      # 运行构建后的后端
pnpm prisma:validate
pnpm prisma:generate
pnpm db:migrate
pnpm db:studio
```

如果 `3000` 端口被占用：

```powershell
$env:PORT="3010"
pnpm dev:api
```

## 2. 后端目录结构

```txt
apps/api/
  prisma/
    schema.prisma
    migrations/
  src/
    app.ts
    server.ts
    config/
      env.ts
    controllers/
      auth.controller.ts
      category.controller.ts
      health.controller.ts
      task.controller.ts
    middlewares/
      error-handler.ts
      not-found.ts
      request-logger.ts
      require-auth.ts
    prisma/
      client.ts
    routes/
      api.routes.ts
      auth.routes.ts
      category.routes.ts
      health.routes.ts
      index.ts
      task.routes.ts
    services/
      auth.service.ts
      category.service.ts
      task.service.ts
    types/
      express.d.ts
    utils/
      app-error.ts
      async-handler.ts
      auth-cookie.ts
      get-auth-user.ts
    validators/
      auth.validator.ts
      category.validator.ts
      common.validator.ts
      task.validator.ts
```

分层职责：

| 层 | 职责 |
| --- | --- |
| `routes` | 定义 URL 和 HTTP Method，把请求分发给 controller |
| `controllers` | 处理 HTTP 输入输出：读取 `req`、调用 service、返回 `res` |
| `services` | 处理业务逻辑和数据库读写 |
| `validators` | 使用 Zod 校验请求体、路径参数、查询参数 |
| `middlewares` | 请求进入 controller 前后的通用逻辑，例如认证、日志、错误处理 |
| `prisma/client.ts` | 统一创建和导出 Prisma Client |
| `utils` | 通用工具函数和业务错误类 |

## 3. 请求生命周期

以 `POST /api/tasks` 为例：

```txt
浏览器 / API 工具
  ↓
Express app.ts
  ↓
CORS 中间件
  ↓
express.json()
  ↓
cookieParser()
  ↓
requestLogger
  ↓
routes/index.ts
  ↓
/api → api.routes.ts
  ↓
/tasks → task.routes.ts
  ↓
requireAuth
  ↓
postTask controller
  ↓
createTaskSchema Zod 校验
  ↓
task.service.ts 业务逻辑
  ↓
Prisma Client
  ↓
PostgreSQL
  ↓
返回 JSON 响应
```

关键文件：

- `src/app.ts`：组装 Express 应用。
- `src/server.ts`：监听端口。
- `src/routes/index.ts`：挂载 `/health` 和 `/api`。
- `src/routes/api.routes.ts`：挂载 `/auth`、`/categories`、`/tasks`。

## 4. 环境变量

环境变量由 `src/config/env.ts` 统一读取。

支持两个 `.env` 位置：

```txt
.env
apps/api/.env
```

后者优先级更高。

核心变量：

```env
NODE_ENV=development
PORT=3000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://todo_user:todo_password@localhost:5432/my_todo?schema=public
JWT_SECRET=dev_todo_jwt_secret_change_me_please
JWT_EXPIRES_IN_SECONDS=604800
COOKIE_NAME=todo_token
```

说明：

- `CLIENT_URL`：CORS 允许的前端地址。
- `DATABASE_URL`：Prisma 运行时和 CLI 连接 PostgreSQL。
- `JWT_SECRET`：签发 JWT 的密钥，生产环境必须替换。
- `COOKIE_NAME`：登录 Cookie 名称。
- `JWT_EXPIRES_IN_SECONDS`：JWT 和 Cookie 有效期。

生产环境要求：

- `NODE_ENV=production`
- 必须使用强随机 `JWT_SECRET`
- 必须使用 HTTPS，因为 Cookie 会启用 `secure`

## 5. 数据库与 Prisma

### 5.1 Prisma 配置

主要文件：

```txt
apps/api/prisma.config.ts
apps/api/prisma/schema.prisma
apps/api/src/prisma/client.ts
```

本项目使用 Prisma 7。

注意点：

- Prisma 7 不再把数据库连接 URL 写在 `schema.prisma` 的 `datasource` 里。
- CLI 使用 `prisma.config.ts` 中的 `datasource.url`。
- 后端运行时使用 `@prisma/adapter-pg` 创建 PostgreSQL adapter。

### 5.2 数据模型

核心模型：

```txt
User
Category
Task
```

关系：

```txt
User 1 - N Category
User 1 - N Task
Category 1 - N Task
```

关键业务规则：

- 用户拥有自己的分类。
- 用户拥有自己的任务。
- 任务可以没有分类。
- 删除用户时，用户的分类和任务会级联删除。
- 删除分类时，任务不会被删除，任务的 `categoryId` 会变成 `null`。

### 5.3 User

用途：保存用户账号。

关键字段：

```txt
id
email
passwordHash
name
createdAt
updatedAt
```

注意：

- `email` 唯一。
- 不保存明文密码，只保存 `passwordHash`。

### 5.4 Category

用途：任务分类。

关键字段：

```txt
id
name
color
userId
createdAt
updatedAt
```

约束：

```prisma
@@unique([userId, name])
```

含义：

- 同一个用户下分类名不能重复。
- 不同用户可以有同名分类。

### 5.5 Task

用途：任务主体。

关键字段：

```txt
id
title
description
status
priority
dueDate
userId
categoryId
createdAt
updatedAt
```

状态枚举：

```txt
TODO
IN_PROGRESS
DONE
```

优先级枚举：

```txt
LOW
MEDIUM
HIGH
```

常用索引：

```prisma
@@index([userId, status])
@@index([userId, categoryId])
@@index([userId, createdAt])
```

这些索引用于任务列表、状态筛选、分类筛选、按创建时间排序。

## 6. 认证模块

认证相关文件：

```txt
controllers/auth.controller.ts
services/auth.service.ts
validators/auth.validator.ts
routes/auth.routes.ts
middlewares/require-auth.ts
utils/auth-cookie.ts
types/express.d.ts
```

接口：

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### 6.1 注册流程

接口：

```txt
POST /api/auth/register
```

请求体：

```json
{
  "email": "demo@example.com",
  "password": "password123",
  "name": "Demo"
}
```

后端流程：

```txt
register controller
  ↓
registerSchema.parse(req.body)
  ↓
registerUser service
  ↓
检查邮箱是否存在
  ↓
bcrypt.hash(password)
  ↓
prisma.user.create()
  ↓
返回用户基础信息
```

返回示例：

```json
{
  "user": {
    "id": "...",
    "email": "demo@example.com",
    "name": "Demo",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

注意：

- 返回值不包含 `passwordHash`。
- 邮箱重复返回 `409`。

### 6.2 登录流程

接口：

```txt
POST /api/auth/login
```

请求体：

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

后端流程：

```txt
login controller
  ↓
loginSchema.parse(req.body)
  ↓
loginUser service
  ↓
根据 email 查询用户
  ↓
bcrypt.compare(password, passwordHash)
  ↓
jwt.sign({ sub: user.id })
  ↓
res.cookie(COOKIE_NAME, token, httpOnly options)
  ↓
返回用户基础信息
```

登录失败统一返回：

```json
{
  "message": "邮箱或密码错误"
}
```

这样可以减少攻击者枚举有效邮箱。

### 6.3 JWT 设计

JWT payload：

```ts
{
  sub: userId
}
```

只放最小必要信息：

- 不放密码。
- 不放完整用户对象。
- 不放敏感权限明细。

### 6.4 Cookie 设计

登录成功后写入 HttpOnly Cookie。

配置位置：

```txt
utils/auth-cookie.ts
```

关键配置：

```ts
{
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/",
  maxAge: env.JWT_EXPIRES_IN_SECONDS * 1000
}
```

含义：

- `httpOnly: true`：前端 JS 不能通过 `document.cookie` 读取 token。
- `sameSite: "lax"`：降低一部分 CSRF 风险。
- `secure: true`：生产环境只通过 HTTPS 发送 Cookie。

### 6.5 获取当前用户

接口：

```txt
GET /api/auth/me
```

流程：

```txt
requireAuth
  ↓
从 Cookie 读取 token
  ↓
jwt.verify()
  ↓
根据 sub 查询用户
  ↓
挂载 req.user
  ↓
me controller 返回 req.user
```

### 6.6 登出

接口：

```txt
POST /api/auth/logout
```

流程：

```txt
res.clearCookie(COOKIE_NAME)
```

返回：

```json
{
  "message": "已退出登录"
}
```

## 7. 认证中间件与权限隔离

文件：

```txt
middlewares/require-auth.ts
```

职责：

```txt
读取 Cookie
  ↓
验证 JWT
  ↓
查询当前用户
  ↓
req.user = user
  ↓
next()
```

为什么不能相信前端传来的 `userId`：

- 前端请求可以被伪造。
- 如果允许前端传 `userId`，用户 A 可以传用户 B 的 ID。
- 服务端必须从可信的登录态中解析用户身份。

本项目权限隔离规则：

```txt
所有分类查询必须带 userId
所有任务查询必须带 userId
创建任务时 categoryId 必须属于当前 userId
```

## 8. 分类模块

接口：

```txt
GET    /api/categories
POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id
```

相关文件：

```txt
routes/category.routes.ts
controllers/category.controller.ts
services/category.service.ts
validators/category.validator.ts
```

### 8.1 创建分类

请求：

```json
{
  "name": "Work",
  "color": "#2563eb"
}
```

流程：

```txt
requireAuth
  ↓
createCategorySchema.parse(req.body)
  ↓
检查当前用户下分类名是否重复
  ↓
prisma.category.create({ userId: req.user.id })
```

### 8.2 查询分类列表

只查询当前用户：

```ts
where: {
  userId
}
```

返回中包含 `_count.tasks`，用于前端显示分类下任务数量。

### 8.3 编辑分类

关键点：

- 先用 `id + userId` 查询分类是否存在。
- 如果改名，检查同一用户下是否重名。
- 只允许当前用户编辑自己的分类。

### 8.4 删除分类

流程：

```txt
查找 id + userId 对应分类
  ↓
updateMany 当前用户相关任务 categoryId = null
  ↓
delete 分类
```

使用事务：

```ts
prisma.$transaction([
  prisma.task.updateMany(...),
  prisma.category.delete(...)
])
```

目的：

- 任务不能因为分类删除而丢失。
- 分类删除和任务解除关联要保持一致。

## 9. 任务模块

接口：

```txt
GET    /api/tasks
POST   /api/tasks
GET    /api/tasks/:id
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

相关文件：

```txt
routes/task.routes.ts
controllers/task.controller.ts
services/task.service.ts
validators/task.validator.ts
```

### 9.1 创建任务

请求示例：

```json
{
  "title": "Write backend docs",
  "description": "整理后端开发流程",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-06-20T10:00:00.000Z",
  "categoryId": "category_id"
}
```

流程：

```txt
requireAuth
  ↓
createTaskSchema.parse(req.body)
  ↓
如果有 categoryId，校验分类属于当前用户
  ↓
prisma.task.create({ userId: req.user.id })
```

为什么要校验分类归属：

- 用户 A 不能把任务绑定到用户 B 的分类。
- 只校验分类 ID 存在是不够的，必须校验 `category.userId === req.user.id`。

### 9.2 查询任务详情

使用：

```ts
where: {
  id: taskId,
  userId
}
```

意义：

- `id` 定位任务。
- `userId` 保证任务属于当前用户。

如果查不到，返回 `404`。

### 9.3 编辑任务

接口：

```txt
PATCH /api/tasks/:id
```

注意：

- 使用 `PATCH` 表示局部更新。
- 不把整个 `req.body` 直接传给 Prisma。
- 只允许更新白名单字段：
  - `title`
  - `description`
  - `status`
  - `priority`
  - `dueDate`
  - `categoryId`

不能允许前端更新：

- `userId`
- `createdAt`
- `updatedAt`
- 任意关系字段

### 9.4 删除任务

使用：

```ts
prisma.task.deleteMany({
  where: {
    id: taskId,
    userId
  }
})
```

为什么用 `deleteMany`：

- 可以同时带 `id + userId`。
- 如果删除数量为 0，说明任务不存在或不属于当前用户。

## 10. 任务搜索、筛选、分页

接口：

```txt
GET /api/tasks
```

查询参数：

```txt
q
status
categoryId
page
pageSize
```

示例：

```txt
GET /api/tasks?q=backend&status=DONE&categoryId=xxx&page=1&pageSize=10
```

返回格式：

```ts
{
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
}
```

动态 where 构造逻辑：

```ts
const where: Prisma.TaskWhereInput = {
  userId
};

if (q) {
  where.OR = [
    { title: { contains: q, mode: "insensitive" } },
    { description: { contains: q, mode: "insensitive" } }
  ];
}

if (status) {
  where.status = status;
}

if (categoryId) {
  where.categoryId = categoryId;
}
```

分页：

```ts
const skip = (page - 1) * pageSize;
const take = pageSize;
```

并行查询：

```ts
const [items, total] = await Promise.all([
  prisma.task.findMany(...),
  prisma.task.count(...)
]);
```

重点：

- 搜索、筛选、分页都必须保留 `userId`。
- 否则用户可能通过搜索查到其他用户数据。

## 11. 参数校验策略

校验文件：

```txt
validators/auth.validator.ts
validators/category.validator.ts
validators/task.validator.ts
validators/common.validator.ts
```

校验对象：

| 输入来源 | 校验方式 |
| --- | --- |
| `req.body` | 业务 schema，例如 `createTaskSchema` |
| `req.params` | `idParamSchema` |
| `req.query` | `listTasksQuerySchema` |

为什么后端必须校验：

- 前端校验可以被绕过。
- API 可以被 Postman、curl、脚本直接调用。
- 数据库约束只能兜底，不能提供友好的业务错误。

Zod 错误由统一错误处理中间件处理，返回：

```json
{
  "message": "请求参数校验失败",
  "errors": {
    "field": ["错误说明"]
  }
}
```

## 12. 错误处理

相关文件：

```txt
utils/app-error.ts
middlewares/error-handler.ts
middlewares/not-found.ts
utils/async-handler.ts
```

### 12.1 AppError

用于业务错误：

```ts
throw new AppError("分类不存在", 404);
throw new AppError("邮箱已被注册", 409);
```

### 12.2 asyncHandler

用于包装异步 controller：

```ts
router.post("/login", asyncHandler(login));
```

作用：

```txt
controller throw error
  ↓
asyncHandler catch
  ↓
next(error)
  ↓
errorHandler
```

### 12.3 errorHandler

统一返回：

```json
{
  "message": "错误信息",
  "errors": {}
}
```

开发环境会额外返回 `stack`，生产环境不会返回。

### 12.4 notFoundHandler

如果请求没有命中任何路由，会返回：

```json
{
  "message": "接口不存在：GET /unknown"
}
```

## 13. API 调试命令

以下示例使用 PowerShell。

### 13.1 登录并保存 Cookie

```powershell
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession

Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
  -Method Post `
  -WebSession $session `
  -ContentType "application/json" `
  -Body '{"email":"demo@example.com","password":"password123"}'
```

后续请求带上：

```powershell
-WebSession $session
```

### 13.2 获取当前用户

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/me" `
  -Method Get `
  -WebSession $session
```

### 13.3 创建分类

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/categories" `
  -Method Post `
  -WebSession $session `
  -ContentType "application/json" `
  -Body '{"name":"Work","color":"#2563eb"}'
```

### 13.4 创建任务

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tasks" `
  -Method Post `
  -WebSession $session `
  -ContentType "application/json" `
  -Body '{"title":"学习 Prisma","description":"完成任务 CRUD","priority":"HIGH"}'
```

### 13.5 搜索任务

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tasks?q=Prisma&page=1&pageSize=10" `
  -Method Get `
  -WebSession $session
```

## 14. 验证清单

后端基础：

```bash
pnpm check:api
pnpm build:api
pnpm prisma:validate
```

数据库：

```bash
pnpm db:migrate
pnpm db:studio
```

接口行为：

- 未登录访问 `/api/categories` 返回 `401`。
- 注册成功后数据库 `users` 表新增用户。
- 密码字段保存为 bcrypt hash，不是明文。
- 登录成功后响应头包含 Set-Cookie。
- `/api/auth/me` 登录后返回当前用户。
- 登出后 `/api/auth/me` 返回 `401`。
- 用户 A 看不到用户 B 的分类。
- 用户 A 看不到用户 B 的任务。
- 不能把任务绑定到其他用户的分类。
- 删除分类后任务仍存在，`categoryId` 变为 `null`。
- 任务搜索、筛选、分页结果只包含当前用户数据。

## 15. 常见问题

### 15.1 端口 3000 被占用

临时换端口：

```powershell
$env:PORT="3010"
pnpm dev:api
```

前端也要同步修改：

```env
VITE_API_URL=http://localhost:3010
```

### 15.2 Prisma 连接失败

检查：

```bash
pnpm prisma:validate
pnpm db:migrate
```

确认 `.env`：

```env
DATABASE_URL=postgresql://todo_user:todo_password@localhost:5432/my_todo?schema=public
```

### 15.3 登录后 `/api/auth/me` 仍然 401

检查：

- 后端 `CLIENT_URL` 是否等于前端地址。
- 前端请求是否带 `credentials: "include"`。
- Cookie 是否被浏览器保存。
- `COOKIE_NAME` 是否一致。

### 15.4 生产环境 Cookie 不生效

生产环境 `secure=true`，必须使用 HTTPS。

如果只是 HTTP，浏览器不会发送 secure Cookie。

## 16. 后续扩展建议

可以继续练习：

- 单元测试：service 层测试。
- 集成测试：用测试数据库跑完整 API。
- 刷新 token / 短 token + 长 session。
- CSRF token。
- 邮箱验证。
- 密码重置。
- 任务软删除。
- 任务排序和拖拽。
- OpenAPI / Swagger 文档。
- 日志系统，例如 pino。
- 请求限流，例如 express-rate-limit。
- 生产数据库备份脚本。

## 17. 后端学习路线复盘

建议按这个顺序复盘源码：

1. `src/server.ts`：服务如何启动。
2. `src/app.ts`：中间件和路由如何注册。
3. `src/routes/api.routes.ts`：业务模块如何挂载。
4. `src/routes/auth.routes.ts`：认证路由如何组织。
5. `src/controllers/auth.controller.ts`：HTTP 输入输出如何处理。
6. `src/services/auth.service.ts`：认证业务逻辑如何实现。
7. `src/middlewares/require-auth.ts`：如何识别当前用户。
8. `src/services/category.service.ts`：如何做用户隔离的 CRUD。
9. `src/services/task.service.ts`：如何处理关联校验、搜索、分页。
10. `src/middlewares/error-handler.ts`：错误如何统一返回。

