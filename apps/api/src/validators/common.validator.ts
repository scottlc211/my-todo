import { z } from "zod";

export const idParamSchema = z.object({
  id: z.string().min(1, "id 不能为空")
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10)
});
