import { z } from "zod";

import { paginationQuerySchema } from "./common.validator";

export const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE"]);
export const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);

const optionalTrimmedText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable();

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "任务标题不能为空").max(100, "任务标题不能超过 100 个字符"),
  description: optionalTrimmedText(1000),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: z.string().datetime("截止时间必须是 ISO 日期字符串").optional().nullable(),
  categoryId: z.string().min(1, "分类 id 不能为空").optional().nullable()
});

export const updateTaskSchema = createTaskSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  {
    message: "至少需要提供一个要更新的字段"
  }
);

export const listTasksQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().optional(),
  status: taskStatusSchema.optional(),
  categoryId: z.string().min(1).optional()
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
