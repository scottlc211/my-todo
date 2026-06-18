# Todo / 任务管理系统全栈学习项目 TODO

## 项目目标

开发一个 Todo / 任务管理系统全栈项目，用来完整练习：

- 后端 API 设计与分层开发
- PostgreSQL 数据库建模
- Prisma ORM 使用
- 用户注册、登录、认证与权限隔离
- Zod 请求参数校验
- React 前端表单联调
- 本地开发与可选部署整理

本项目重点是 **后端学习**，前端主要用于完成真实的全栈联调。

## 技术栈

### 后端

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma
- Zod
- bcrypt
- JWT
- HttpOnly Cookie

### 前端

- React
- Vite
- TypeScript
- React Hook Form
- Zod

### 部署

- Docker / Docker Compose 仅作为可选扩展
- 本机开发不强制要求 Docker
- 如果本机内存不足，可以只使用本地 PostgreSQL + 本地启动前后端

## 学习原则

- 按阶段开发，不一次性完成所有功能。
- 每个阶段完成后都要能运行、验证、复盘。
- 后端代码需要添加适量中文学习注释。
- 注释重点解释“为什么这样做”，不是简单翻译代码。
- 每个接口开发时都要明确：
  - 请求从哪里进来
  - 参数如何校验
  - 业务逻辑在哪里处理
  - 数据库如何查询
  - 错误如何返回
  - 用户权限如何隔离

---

## 阶段 1：项目初始化与后端基础

### 学习目标

理解一个 Express + TypeScript 后端项目的基本结构，掌握请求从进入服务到返回响应的基础流程。

### 开发任务

- [x] 创建项目基础目录结构：

```txt
apps/
  api/
  web/
```

- [x] 初始化后端项目。
- [x] 配置 TypeScript。
- [x] 配置 Express 应用。
- [x] 增加 `/health` 健康检查接口。
- [x] 配置环境变量读取。
- [x] 增加请求日志中间件。
- [x] 增加统一错误处理中间件。
- [x] 规划后端目录结构：

```txt
apps/api/src/
  app.ts
  server.ts
  config/
  routes/
  controllers/
  services/
  middlewares/
  validators/
  prisma/
  utils/
```

### 注释要求

- [x] 注释说明 `app.ts` 和 `server.ts` 的职责区别。
- [x] 注释说明中间件的执行顺序。
- [x] 注释说明统一错误处理的作用。

### 验收标准

- [x] 后端服务可以正常启动。
- [x] 访问 `/health` 返回正常响应。
- [x] 控制台可以看到请求日志。
- [x] 出错时可以返回统一格式的错误信息。

---

## 阶段 2：PostgreSQL + Prisma 数据库建模

### 学习目标

掌握 Prisma 如何连接 PostgreSQL，理解 schema、migration、client generate、Prisma Studio 的作用。

### 开发任务

- [x] 安装并配置 Prisma。
- [x] 配置 PostgreSQL 数据库连接。
- [x] 创建 Prisma schema。
- [x] 定义 `User` 模型。
- [x] 定义 `Category` 模型。
- [x] 定义 `Task` 模型。
- [x] 定义任务状态枚举：

```txt
TODO
IN_PROGRESS
DONE
```

- [x] 定义任务优先级枚举：

```txt
LOW
MEDIUM
HIGH
```

- [x] 创建并执行 migration。
- [x] 生成 Prisma Client。
- [x] 使用 Prisma Studio 查看数据库表。

### 数据关系

- [x] 一个用户可以拥有多个分类。
- [x] 一个用户可以拥有多个任务。
- [x] 一个分类可以关联多个任务。
- [x] 所有任务和分类都必须通过 `userId` 做用户隔离。

### 注释要求

- [x] 在 Prisma schema 中注释说明表关系。
- [x] 在数据库访问代码中注释说明关键查询目的。
- [x] 在 README 或阶段笔记中说明：
  - [x] migration 是什么
  - [x] Prisma Client 是什么
  - [x] Prisma Studio 是什么

### 验收标准

- [x] migration 执行成功。
- [x] 数据库中可以看到 `User`、`Category`、`Task` 表。
- [x] Prisma Studio 可以正常打开。

### 阶段进度记录

- 已安装 Prisma、@prisma/client、PostgreSQL adapter 和 pg。
- 已定义 `User`、`Category`、`Task`、任务状态枚举和优先级枚举。
- 已生成 Prisma Client。
- 已离线生成 `apps/api/prisma/migrations/0001_init/migration.sql`。
- 已确认 PostgreSQL 数据库 `my_todo` 连接正常，迁移状态为最新。
- 已通过 Prisma Client 只读查询确认 `users`、`categories`、`tasks` 表可访问。
- 后续可执行 `pnpm db:studio` 打开 Prisma Studio 查看表。

---

## 阶段 3：注册、登录、登出

### 学习目标

理解完整认证流程：参数校验、密码哈希、用户查询、JWT 生成、Cookie 写入。

### 开发任务

- [x] 实现注册接口：

```txt
POST /api/auth/register
```

- [x] 实现登录接口：

```txt
POST /api/auth/login
```

- [x] 实现登出接口：

```txt
POST /api/auth/logout
```

- [x] 实现获取当前用户接口：

```txt
GET /api/auth/me
```

- [x] 使用 Zod 校验注册参数。
- [x] 使用 Zod 校验登录参数。
- [x] 使用 bcrypt 哈希密码。
- [x] 使用 bcrypt 校验密码。
- [x] 登录成功后生成 JWT。
- [x] 将 JWT 写入 HttpOnly Cookie。
- [x] 登出时清空 Cookie。

### 注册流程

- [x] 校验请求参数。
- [x] 查询邮箱是否已存在。
- [x] 对密码进行哈希处理。
- [x] 创建用户。
- [x] 返回用户基础信息，不返回密码字段。

### 登录流程

- [x] 校验请求参数。
- [x] 根据邮箱查询用户。
- [x] 比对密码。
- [x] 生成 JWT。
- [x] 写入 HttpOnly Cookie。
- [x] 返回当前用户基础信息。

### 注释要求

- [x] 注释说明为什么不能明文存储密码。
- [x] 注释说明 bcrypt hash 和 compare 的作用。
- [x] 注释说明 JWT payload 中只放最小必要信息。
- [x] 注释说明 HttpOnly Cookie 可以降低 XSS 读取 token 的风险。

### 验收标准

- [x] 用户可以注册。
- [x] 重复邮箱注册会失败。
- [x] 用户可以登录。
- [x] 密码错误会登录失败。
- [x] 登录后浏览器中可以看到 Cookie。
- [x] `/api/auth/me` 可以返回当前用户。
- [x] 登出后 `/api/auth/me` 不再返回当前用户。

### 阶段完成记录

- 已实现 `POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`。
- 已使用 Zod 校验注册和登录请求体。
- 已使用 bcryptjs 完成 bcrypt 哈希和密码比对。
- 已使用 JWT + HttpOnly Cookie 保存登录态。
- 已完成端到端接口验证，并清理测试账号。

---

## 阶段 4：认证中间件与权限隔离

### 学习目标

理解后端如何识别当前登录用户，以及为什么不能相信前端传来的 `userId`。

### 开发任务

- [x] 实现 `requireAuth` 认证中间件。
- [x] 从 Cookie 中读取 JWT。
- [x] 校验 JWT 是否有效。
- [x] 根据 JWT 中的用户 ID 查询用户。
- [x] 将当前用户挂载到 `req.user`。
- [x] 未登录或 token 无效时返回 401。
- [x] 为分类和任务接口预留认证保护。

### 注释要求

- [x] 注释说明认证中间件在请求生命周期中的位置。
- [x] 注释说明为什么服务端要自己从 token 中解析用户。
- [x] 注释说明为什么不能使用前端传来的 `userId`。

### 验收标准

- [x] 未登录访问受保护接口返回 401。
- [x] 登录后访问受保护接口可以通过。
- [x] 后续业务代码可以通过 `req.user` 获取当前用户。

---

## 阶段 5：分类 CRUD

### 学习目标

掌握带用户隔离的基础 CRUD，并理解 controller、service、validator 的分工。

### 开发任务

- [x] 实现分类列表接口：

```txt
GET /api/categories
```

- [x] 实现创建分类接口：

```txt
POST /api/categories
```

- [x] 实现编辑分类接口：

```txt
PATCH /api/categories/:id
```

- [x] 实现删除分类接口：

```txt
DELETE /api/categories/:id
```

- [x] 分类名称按当前用户隔离。
- [x] 同一用户下分类名称建议唯一。
- [x] 删除分类时不删除任务，只将相关任务的 `categoryId` 置空。

### 注释要求

- [x] 注释说明 controller 负责 HTTP 输入输出。
- [x] 注释说明 service 负责业务逻辑。
- [x] 注释说明 Prisma 查询为什么必须带 `userId`。
- [x] 注释说明删除分类前为什么要处理关联任务。

### 验收标准

- [x] 登录用户可以创建分类。
- [x] 登录用户可以查看自己的分类。
- [x] 登录用户可以编辑自己的分类。
- [x] 登录用户可以删除自己的分类。
- [x] 用户 A 不能查看或操作用户 B 的分类。

---

## 阶段 6：任务 CRUD

### 学习目标

掌握核心业务资源的增删改查，理解任务和分类之间的关联校验。

### 开发任务

- [x] 实现任务列表接口：

```txt
GET /api/tasks
```

- [x] 实现创建任务接口：

```txt
POST /api/tasks
```

- [x] 实现任务详情接口：

```txt
GET /api/tasks/:id
```

- [x] 实现编辑任务接口：

```txt
PATCH /api/tasks/:id
```

- [x] 实现删除任务接口：

```txt
DELETE /api/tasks/:id
```

- [x] 创建任务时校验 `categoryId` 是否属于当前用户。
- [x] 编辑任务时只允许更新白名单字段。
- [x] 删除任务时只允许删除当前用户自己的任务。

### 注释要求

- [x] 注释说明 RESTful API 的设计思路。
- [x] 注释说明 `POST` 和 `PATCH` 的区别。
- [x] 注释说明为什么服务端需要再次校验分类归属。
- [x] 注释说明 Prisma `where` 条件中使用 `id + userId` 的意义。

### 验收标准

- [x] 登录用户可以创建任务。
- [x] 登录用户可以查看自己的任务列表。
- [x] 登录用户可以查看自己的任务详情。
- [x] 登录用户可以编辑自己的任务。
- [x] 登录用户可以删除自己的任务。
- [x] 用户 A 不能查看或操作用户 B 的任务。
- [x] 不能把任务绑定到其他用户的分类。

---

## 阶段 7：搜索、筛选、分页

### 学习目标

掌握后端如何根据查询参数动态构造数据库查询条件。

### 开发任务

- [x] 扩展任务列表接口：

```txt
GET /api/tasks
```

- [x] 支持关键词搜索：

```txt
q
```

- [x] 支持状态筛选：

```txt
status
```

- [x] 支持分类筛选：

```txt
categoryId
```

- [x] 支持分页参数：

```txt
page
pageSize
```

- [x] 返回分页格式：

```ts
{
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
}
```

### 注释要求

- [x] 注释说明如何动态构造 Prisma `where` 条件。
- [x] 注释说明 `skip` 和 `take` 的分页作用。
- [x] 注释说明搜索和筛选时仍然必须带 `userId`。

### 验收标准

- [x] 可以按标题或描述搜索任务。
- [x] 可以按状态筛选任务。
- [x] 可以按分类筛选任务。
- [x] 可以分页查看任务。
- [x] 搜索、筛选、分页结果仍然只包含当前用户的数据。

---

## 阶段 8：前端联调

### 学习目标

通过前端页面验证后端认证、Cookie、表单校验和 API 调用链路。

### 开发任务

- [x] 创建 React + Vite 前端项目。
- [x] 实现注册页。
- [x] 实现登录页。
- [x] 实现任务页。
- [x] 实现分类管理功能。
- [x] 实现任务创建表单。
- [x] 实现任务编辑表单。
- [x] 实现任务状态切换。
- [x] 实现任务删除。
- [x] 实现搜索和筛选。
- [x] 前端请求后端时携带 Cookie：

```ts
credentials: "include"
```

- [x] 使用 React Hook Form 管理表单。
- [x] 使用 Zod 校验表单。
- [x] 401 时跳转登录页。

### 注释要求

- [x] 注释说明前端校验和后端校验分别解决什么问题。
- [x] 注释说明为什么跨端请求需要 `credentials: "include"`。
- [x] 注释说明前端如何根据 401 判断登录失效。

### 验收标准

- [x] 可以从前端完成注册。
- [x] 可以从前端完成登录。
- [x] 登录后刷新页面仍能保持会话。
- [x] 可以创建分类。
- [x] 可以创建任务。
- [x] 可以编辑任务。
- [x] 可以切换任务状态。
- [x] 可以搜索任务。
- [x] 可以删除任务。
- [x] 登出后无法继续访问任务页。

---

## 阶段 9：可选 Docker / 部署说明

### 学习目标

了解项目如何被容器化和部署，但不把 Docker 作为本机必须验收条件。

### 开发任务

- [x] 补充 `.env.example`。
- [x] 补充 `.env.production.example`。
- [x] 可选编写后端 Dockerfile。
- [x] 可选编写前端 Dockerfile。
- [x] 可选编写 `docker-compose.yml`。
- [x] README 中说明本地非 Docker 启动方式。
- [x] README 中说明 Docker 可选启动方式。
- [x] README 中说明 VPS 部署注意事项。

### 部署说明重点

- [x] 生产环境 Cookie 需要启用 `secure`。
- [x] 生产环境需要配置强随机 `JWT_SECRET`。
- [x] 数据库需要持久化和备份。
- [x] 可以使用 Nginx 或 Caddy 做反向代理。
- [x] 不支持 Docker 的机器可以跳过 Docker 验收。

### 验收标准

- [x] 本机非 Docker 方式有清晰启动文档。
- [x] Docker 方式被标记为可选。
- [x] 部署注意事项写入 README。

---

## 最终验收清单

- [x] 用户可以注册、登录、登出。
- [x] 登录态通过 HttpOnly Cookie 保持。
- [x] 未登录不能访问任务和分类接口。
- [x] 用户之间的数据完全隔离。
- [x] 可以创建、编辑、删除分类。
- [x] 可以创建、编辑、删除任务。
- [x] 可以标记任务状态。
- [x] 可以搜索任务。
- [x] 可以按状态筛选任务。
- [x] 可以按分类筛选任务。
- [x] 可以分页查看任务。
- [x] 前端可以完整联调主要流程。
- [x] 后端代码包含适量中文学习注释。
- [x] README 记录本地启动、数据库迁移、接口说明和阶段学习步骤。
- [x] Docker 只作为可选部署内容，不作为本机必须验收项。


## ????????

- ???????? `requireAuth`??? `req.user` ????????
- ????? CRUD??????????????????????
- ????? CRUD?????????????????
- ?????????????????????
- ??? React + Vite ?????????? React Hook Form + Zod?
- ?????? Docker ??????? Docker ??? VPS ???????

## 后续建议 commit message

```txt
docs: add project todo plan
```
