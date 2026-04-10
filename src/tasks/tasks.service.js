import crypto from "node:crypto";
import { addTask, deleteTask, getAllTasks, updateTask } from "./tasks.store.js";

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function normalizeTitle(input) {
  if (typeof input !== "string") return null;
  const title = input.trim();
  if (!title) return null;
  if (title.length > 200) return null;
  return title;
}

export async function listTasks() {
  return getAllTasks();
}

export async function createTask(body) {
  const title = normalizeTitle(body?.title);
  if (!title) throw httpError(400, "title is required (1-200 chars)");

  const task = {
    id: crypto.randomUUID(),
    title,
    completed: false,
    createdAt: new Date().toISOString()
  };

  return addTask(task);
}

export async function patchTask(id, body) {
  if (typeof id !== "string" || !id.trim()) throw httpError(400, "id is required");

  const patch = {};

  if (Object.prototype.hasOwnProperty.call(body ?? {}, "completed")) {
    if (typeof body.completed !== "boolean") throw httpError(400, "completed must be a boolean");
    patch.completed = body.completed;
  }

  if (Object.prototype.hasOwnProperty.call(body ?? {}, "title")) {
    const title = normalizeTitle(body.title);
    if (!title) throw httpError(400, "title must be 1-200 chars");
    patch.title = title;
  }

  if (Object.keys(patch).length === 0) throw httpError(400, "At least one field must be provided: completed, title");

  const updated = await updateTask(id, patch);
  if (!updated) throw httpError(404, "Task not found");
  return updated;
}

export async function removeTask(id) {
  if (typeof id !== "string" || !id.trim()) throw httpError(400, "id is required");
  const ok = await deleteTask(id);
  if (!ok) throw httpError(404, "Task not found");
  return { id };
}

