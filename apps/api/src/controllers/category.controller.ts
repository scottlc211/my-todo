import type { Request, Response } from "express";

import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory
} from "../services/category.service";
import { getAuthUser } from "../utils/get-auth-user";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validator";
import { idParamSchema } from "../validators/common.validator";

export async function getCategories(req: Request, res: Response) {
  const user = getAuthUser(req);
  const categories = await listCategories(user.id);

  return res.json({
    items: categories
  });
}

export async function postCategory(req: Request, res: Response) {
  const user = getAuthUser(req);
  const input = createCategorySchema.parse(req.body);
  const category = await createCategory(user.id, input);

  return res.status(201).json({
    category
  });
}

export async function patchCategory(req: Request, res: Response) {
  const user = getAuthUser(req);
  const params = idParamSchema.parse(req.params);
  const input = updateCategorySchema.parse(req.body);
  const category = await updateCategory(user.id, params.id, input);

  return res.json({
    category
  });
}

export async function removeCategory(req: Request, res: Response) {
  const user = getAuthUser(req);
  const params = idParamSchema.parse(req.params);
  await deleteCategory(user.id, params.id);

  return res.status(204).send();
}
