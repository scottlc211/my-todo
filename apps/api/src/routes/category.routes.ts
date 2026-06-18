import { Router } from "express";

import {
  getCategories,
  patchCategory,
  postCategory,
  removeCategory
} from "../controllers/category.controller";
import { requireAuth } from "../middlewares/require-auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.use(requireAuth);

router.get("/", asyncHandler(getCategories));
router.post("/", asyncHandler(postCategory));
router.patch("/:id", asyncHandler(patchCategory));
router.delete("/:id", asyncHandler(removeCategory));

export default router;
