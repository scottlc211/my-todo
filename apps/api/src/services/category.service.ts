import { prisma } from "../prisma/client";
import { AppError } from "../utils/app-error";
import type { CreateCategoryInput, UpdateCategoryInput } from "../validators/category.validator";

async function assertCategoryNameAvailable(userId: string, name: string, exceptCategoryId?: string) {
  const existingCategory = await prisma.category.findFirst({
    where: {
      userId,
      name,
      ...(exceptCategoryId
        ? {
            NOT: {
              id: exceptCategoryId
            }
          }
        : {})
    }
  });

  if (existingCategory) {
    throw new AppError("分类名称已存在", 409);
  }
}

export async function listCategories(userId: string) {
  /**
   * 所有分类查询都带 userId。
   *
   * 学习重点：
   * - userId 来自 req.user，不来自前端请求体。
   * - 这样用户 A 永远查不到用户 B 的分类。
   */
  return prisma.category.findMany({
    where: {
      userId
    },
    orderBy: {
      createdAt: "desc"
    },
    include: {
      _count: {
        select: {
          tasks: true
        }
      }
    }
  });
}

export async function createCategory(userId: string, input: CreateCategoryInput) {
  await assertCategoryNameAvailable(userId, input.name);

  return prisma.category.create({
    data: {
      name: input.name,
      color: input.color,
      userId
    }
  });
}

export async function updateCategory(userId: string, categoryId: string, input: UpdateCategoryInput) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId
    }
  });

  if (!category) {
    throw new AppError("分类不存在", 404);
  }

  if (input.name) {
    await assertCategoryNameAvailable(userId, input.name, categoryId);
  }

  return prisma.category.update({
    where: {
      id: categoryId
    },
    data: input
  });
}

export async function deleteCategory(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId
    }
  });

  if (!category) {
    throw new AppError("分类不存在", 404);
  }

  /**
   * 删除分类前先解除任务关联。
   *
   * 学习重点：
   * - 任务是主要业务数据，删除分类不应该把任务一起删掉。
   * - 虽然数据库外键也配置了 SetNull，这里显式 updateMany 更方便学习流程。
   */
  await prisma.$transaction([
    prisma.task.updateMany({
      where: {
        userId,
        categoryId
      },
      data: {
        categoryId: null
      }
    }),
    prisma.category.delete({
      where: {
        id: categoryId
      }
    })
  ]);
}
