import type { Prisma } from "@prisma/client";

import { prisma } from "../prisma/client";
import { AppError } from "../utils/app-error";
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from "../validators/task.validator";

async function assertCategoryBelongsToUser(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      userId
    }
  });

  if (!category) {
    throw new AppError("分类不存在或不属于当前用户", 400);
  }
}

function toDateOrNull(value: string | null | undefined) {
  if (value === null) {
    return null;
  }

  if (typeof value === "string") {
    return new Date(value);
  }

  return undefined;
}

export async function listTasks(userId: string, query: ListTasksQuery) {
  const where: Prisma.TaskWhereInput = {
    userId
  };

  if (query.q) {
    /**
     * 动态构造搜索条件。
     *
     * 学习重点：
     * - OR 表示标题或描述任意一个字段命中即可。
     * - userId 始终保留在最外层，保证搜索结果仍然只属于当前用户。
     */
    where.OR = [
      {
        title: {
          contains: query.q,
          mode: "insensitive"
        }
      },
      {
        description: {
          contains: query.q,
          mode: "insensitive"
        }
      }
    ];
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  const skip = (query.page - 1) * query.pageSize;
  const take = query.pageSize;

  /**
   * 分页查询。
   *
   * 学习重点：
   * - skip 表示跳过多少条。
   * - take 表示本页最多取多少条。
   * - total 用来让前端计算总页数。
   */
  const [items, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take,
      orderBy: {
        createdAt: "desc"
      },
      include: {
        category: true
      }
    }),
    prisma.task.count({
      where
    })
  ]);

  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize
  };
}

export async function createTask(userId: string, input: CreateTaskInput) {
  if (input.categoryId) {
    await assertCategoryBelongsToUser(userId, input.categoryId);
  }

  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: toDateOrNull(input.dueDate),
      categoryId: input.categoryId,
      userId
    },
    include: {
      category: true
    }
  });
}

export async function getTaskById(userId: string, taskId: string) {
  /**
   * 通过 id + userId 查询任务。
   *
   * 学习重点：
   * - id 保证定位具体任务。
   * - userId 保证只能定位当前用户自己的任务。
   */
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId
    },
    include: {
      category: true
    }
  });

  if (!task) {
    throw new AppError("任务不存在", 404);
  }

  return task;
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  await getTaskById(userId, taskId);

  if (input.categoryId) {
    await assertCategoryBelongsToUser(userId, input.categoryId);
  }

  const data: Prisma.TaskUpdateInput = {};

  /**
   * 只更新白名单字段。
   *
   * 学习重点：
   * - 不把 req.body 整个丢给 Prisma。
   * - 避免前端传入 userId、createdAt 等字段修改不该修改的数据。
   */
  if (Object.prototype.hasOwnProperty.call(input, "title")) {
    data.title = input.title;
  }

  if (Object.prototype.hasOwnProperty.call(input, "description")) {
    data.description = input.description;
  }

  if (Object.prototype.hasOwnProperty.call(input, "status")) {
    data.status = input.status;
  }

  if (Object.prototype.hasOwnProperty.call(input, "priority")) {
    data.priority = input.priority;
  }

  if (Object.prototype.hasOwnProperty.call(input, "dueDate")) {
    data.dueDate = toDateOrNull(input.dueDate);
  }

  if (Object.prototype.hasOwnProperty.call(input, "categoryId")) {
    data.category = input.categoryId
      ? {
          connect: {
            id: input.categoryId
          }
        }
      : {
          disconnect: true
        };
  }

  return prisma.task.update({
    where: {
      id: taskId
    },
    data,
    include: {
      category: true
    }
  });
}

export async function deleteTask(userId: string, taskId: string) {
  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      userId
    }
  });

  if (result.count === 0) {
    throw new AppError("任务不存在", 404);
  }
}
