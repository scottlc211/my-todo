import { z } from "zod";

const colorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "分类颜色必须是十六进制颜色，例如 #64748b");

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "分类名称不能为空").max(50, "分类名称不能超过 50 个字符"),
  color: colorSchema.optional()
});

export const updateCategorySchema = createCategorySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "至少需要提供一个要更新的字段"
  }
);

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
