import { Router } from "express";

import authRoutes from "./auth.routes";
import categoryRoutes from "./category.routes";
import taskRoutes from "./task.routes";

const router = Router();

/**
 * API 根路由。
 *
 * 后续会继续挂载：
 * - /api/auth
 * - /api/categories
 * - /api/tasks
 */
router.get("/", (_req, res) => {
  res.json({
    name: "my-todo-api",
    message: "API is running"
  });
});

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/tasks", taskRoutes);

export default router;
