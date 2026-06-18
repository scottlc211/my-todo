import { z } from "zod";

/**
 * 注册请求体验证。
 *
 * 学习重点：
 * - 前端校验只能提升用户体验，不能替代后端校验。
 * - 后端必须再次校验，因为任何人都可以绕过浏览器直接请求 API。
 */
export const registerSchema = z.object({
  email: z.string().email("邮箱格式不正确").trim().toLowerCase(),
  password: z.string().min(8, "密码至少需要 8 位"),
  name: z
    .string()
    .trim()
    .min(1, "昵称不能为空")
    .max(50, "昵称不能超过 50 个字符")
    .optional()
});

/**
 * 登录请求体验证。
 *
 * 学习重点：
 * - 登录时只需要 email 和 password。
 * - email 统一转小写，避免同一个邮箱因为大小写产生多个账号。
 */
export const loginSchema = z.object({
  email: z.string().email("邮箱格式不正确").trim().toLowerCase(),
  password: z.string().min(1, "密码不能为空")
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
