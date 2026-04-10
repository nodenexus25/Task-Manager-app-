import express from "express";
import { createTask, listTasks, patchTask, removeTask } from "./tasks.service.js";

export const tasksRouter = express.Router();

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

tasksRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const tasks = await listTasks();
    res.json({ data: tasks });
  })
);

tasksRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const task = await createTask(req.body);
    res.status(201).json({ data: task });
  })
);

tasksRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const task = await patchTask(req.params.id, req.body);
    res.json({ data: task });
  })
);

tasksRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const result = await removeTask(req.params.id);
    res.json({ data: result });
  })
);

