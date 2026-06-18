import type { Request, Response } from "express";

import { createTask, deleteTask, getTaskById, listTasks, updateTask } from "../services/task.service";
import { getAuthUser } from "../utils/get-auth-user";
import { idParamSchema } from "../validators/common.validator";
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from "../validators/task.validator";

export async function getTasks(req: Request, res: Response) {
  const user = getAuthUser(req);
  const query = listTasksQuerySchema.parse(req.query);
  const result = await listTasks(user.id, query);

  return res.json(result);
}

export async function postTask(req: Request, res: Response) {
  const user = getAuthUser(req);
  const input = createTaskSchema.parse(req.body);
  const task = await createTask(user.id, input);

  return res.status(201).json({
    task
  });
}

export async function getTask(req: Request, res: Response) {
  const user = getAuthUser(req);
  const params = idParamSchema.parse(req.params);
  const task = await getTaskById(user.id, params.id);

  return res.json({
    task
  });
}

export async function patchTask(req: Request, res: Response) {
  const user = getAuthUser(req);
  const params = idParamSchema.parse(req.params);
  const input = updateTaskSchema.parse(req.body);
  const task = await updateTask(user.id, params.id, input);

  return res.json({
    task
  });
}

export async function removeTask(req: Request, res: Response) {
  const user = getAuthUser(req);
  const params = idParamSchema.parse(req.params);
  await deleteTask(user.id, params.id);

  return res.status(204).send();
}
