import fs from "node:fs/promises";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dataFilePath = path.join(dataDir, "tasks.json");

let tasksCache = null;

async function ensureLoaded() {
  if (tasksCache) return;

  await fs.mkdir(dataDir, { recursive: true });

  try {
    const raw = await fs.readFile(dataFilePath, "utf8");
    const parsed = JSON.parse(raw);
    tasksCache = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err?.code === "ENOENT") {
      tasksCache = [];
      await persist();
      return;
    }
    throw err;
  }
}

async function persist() {
  await fs.writeFile(dataFilePath, JSON.stringify(tasksCache, null, 2) + "\n", "utf8");
}

export async function getAllTasks() {
  await ensureLoaded();
  return tasksCache;
}

export async function addTask(task) {
  await ensureLoaded();
  tasksCache.unshift(task);
  await persist();
  return task;
}

export async function updateTask(id, patch) {
  await ensureLoaded();
  const index = tasksCache.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated = { ...tasksCache[index], ...patch };
  tasksCache[index] = updated;
  await persist();
  return updated;
}

export async function deleteTask(id) {
  await ensureLoaded();
  const index = tasksCache.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasksCache.splice(index, 1);
  await persist();
  return true;
}

