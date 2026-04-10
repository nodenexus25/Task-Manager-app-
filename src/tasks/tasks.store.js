import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

let dataDir = process.env.TASKS_DATA_DIR || path.join(process.cwd(), "data");
let persistent = true;

function dataFilePath() {
  return path.join(dataDir, "tasks.json");
}

let tasksCache = null;

async function ensureLoaded() {
  if (tasksCache) return;

  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (err) {
    if (err?.code === "EROFS" || err?.code === "EPERM") {
      try {
        dataDir = path.join(os.tmpdir(), "task-manager-data");
        await fs.mkdir(dataDir, { recursive: true });
        console.warn(`Falling back to temporary dir: ${dataDir}`);
      } catch {
        persistent = false;
        tasksCache = [];
        return;
      }
    } else {
      throw err;
    }
  }

  try {
    const raw = await fs.readFile(dataFilePath(), "utf8");
    const parsed = JSON.parse(raw);
    tasksCache = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err?.code === "ENOENT") {
      tasksCache = [];
      await persist();
      return;
    }
    if (err?.code === "EROFS" || err?.code === "EPERM") {
      persistent = false;
      tasksCache = [];
      return;
    }
    throw err;
  }
}

async function persist() {
  if (!persistent) return;
  try {
    await fs.writeFile(dataFilePath(), JSON.stringify(tasksCache, null, 2) + "\n", "utf8");
  } catch (err) {
    if (err?.code === "EROFS" || err?.code === "EPERM") {
      persistent = false;
      console.warn("File system is read-only. Continuing with in-memory storage.");
      return;
    }
    throw err;
  }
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
