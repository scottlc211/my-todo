import { Router } from "express";

import apiRoutes from "./api.routes";
import healthRoutes from "./health.routes";

const router = Router();

// 健康检查放在根路径，方便本地或部署平台直接访问 /health。
router.use("/health", healthRoutes);

// 后续认证、分类、任务等业务接口都会挂在 /api 下。
router.use("/api", apiRoutes);

export default router;
