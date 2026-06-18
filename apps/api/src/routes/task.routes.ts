import { Router } from "express";

import { getTask, getTasks, patchTask, postTask, removeTask } from "../controllers/task.controller";
import { requireAuth } from "../middlewares/require-auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.use(requireAuth);

router.get("/", asyncHandler(getTasks));
router.post("/", asyncHandler(postTask));
router.get("/:id", asyncHandler(getTask));
router.patch("/:id", asyncHandler(patchTask));
router.delete("/:id", asyncHandler(removeTask));

export default router;
