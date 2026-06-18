import bcrypt from "bcryptjs";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { User } from "@prisma/client";

import { env } from "../config/env";
import { prisma } from "../prisma/client";
import { AppError } from "../utils/app-error";
import type { LoginInput, RegisterInput } from "../validators/auth.validator";

const PASSWORD_SALT_ROUNDS = 12;

export type PublicUser = {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function createAuthToken(userId: string) {
  /**
   * JWT payload 只放最小必要信息。
   *
   * 学习重点：
   * - token 会发给浏览器保存，里面不应该放密码、权限明细等敏感信息。
   * - 这里只放 sub，也就是当前登录用户 ID。
   */
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN_SECONDS
  });
}

function getUserIdFromToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (typeof payload === "string") {
      throw new AppError("登录状态无效", 401);
    }

    const typedPayload = payload as JwtPayload;

    if (!typedPayload.sub || typeof typedPayload.sub !== "string") {
      throw new AppError("登录状态无效", 401);
    }

    return typedPayload.sub;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("登录状态已失效，请重新登录", 401);
  }
}

export async function registerUser(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: input.email
    }
  });

  if (existingUser) {
    throw new AppError("邮箱已被注册", 409);
  }

  /**
   * 不能明文存储密码。
   *
   * 学习重点：
   * - 如果数据库泄露，明文密码会直接暴露用户真实密码。
   * - bcrypt 会加入 salt 并多轮计算，让攻击者更难反推出原始密码。
   */
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name
    }
  });

  return toPublicUser(user);
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email
    }
  });

  /**
   * 登录失败时返回统一提示。
   *
   * 学习重点：
   * - 不明确告诉用户“邮箱不存在”还是“密码错误”。
   * - 这样可以减少攻击者枚举有效邮箱的机会。
   */
  if (!user) {
    throw new AppError("邮箱或密码错误", 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("邮箱或密码错误", 401);
  }

  return {
    user: toPublicUser(user),
    token: createAuthToken(user.id)
  };
}

export async function getCurrentUserByToken(token: string | undefined) {
  if (!token) {
    throw new AppError("未登录", 401);
  }

  const userId = getUserIdFromToken(token);

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  });

  if (!user) {
    throw new AppError("登录用户不存在，请重新登录", 401);
  }

  return toPublicUser(user);
}
