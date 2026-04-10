const els = {
  form: document.querySelector("#new-task-form"),
  titleInput: document.querySelector("#new-task-title"),
  submitButton: document.querySelector("#new-task-submit"),
  status: document.querySelector("#status"),
  list: document.querySelector("#task-list"),
  taskCount: document.querySelector("#task-count"),
  filterButtons: Array.from(document.querySelectorAll(".filter"))
};

const state = {
  tasks: [],
  filter: "all",
  loading: false,
  error: ""
};

function setStatus(message, kind = "info") {
  els.status.textContent = message || "";
  els.status.dataset.kind = kind;
}

function setLoading(loading) {
  state.loading = loading;
  els.submitButton.disabled = loading;
  els.titleInput.disabled = loading;
  for (const btn of els.filterButtons) btn.disabled = loading;
  for (const button of els.list.querySelectorAll("button, input")) button.disabled = loading;
}

async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const message = body?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return body?.data;
}

function applyFilter(tasks, filter) {
  if (filter === "active") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

function render() {
  const filtered = applyFilter(state.tasks, state.filter);

  els.taskCount.textContent = `${state.tasks.length} task${state.tasks.length === 1 ? "" : "s"}`;

  els.list.innerHTML = "";
  if (filtered.length === 0) {
    const li = document.createElement("li");
    li.className = "task task--empty";
    li.textContent = state.loading ? "Loading…" : "No tasks to show.";
    els.list.appendChild(li);
    return;
  }

  for (const task of filtered) {
    const li = document.createElement("li");
    li.className = `task ${task.completed ? "task--completed" : ""}`.trim();
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(task.completed);
    checkbox.className = "task__toggle";
    checkbox.setAttribute("aria-label", "Toggle completed");

    const title = document.createElement("span");
    title.className = "task__title";
    title.textContent = task.title;

    const meta = document.createElement("span");
    meta.className = "task__meta";
    meta.textContent = new Date(task.createdAt).toLocaleString();

    const del = document.createElement("button");
    del.type = "button";
    del.className = "task__delete";
    del.textContent = "Delete";

    li.appendChild(checkbox);
    li.appendChild(title);
    li.appendChild(meta);
    li.appendChild(del);
    els.list.appendChild(li);
  }

  setLoading(state.loading);
}

async function refreshTasks() {
  try {
    setLoading(true);
    setStatus("Loading…");
    state.error = "";

    const tasks = await request("/tasks");
    state.tasks = Array.isArray(tasks) ? tasks : [];
    setStatus("");
  } catch (err) {
    state.error = err?.message || "Failed to load tasks";
    setStatus(state.error, "error");
  } finally {
    setLoading(false);
    render();
  }
}

async function addNewTask(title) {
  try {
    setLoading(true);
    setStatus("Adding…");
    await request("/tasks", { method: "POST", body: JSON.stringify({ title }) });
    els.titleInput.value = "";
    await refreshTasks();
  } catch (err) {
    setStatus(err?.message || "Failed to add task", "error");
  } finally {
    setLoading(false);
    render();
  }
}

async function toggleTask(id, completed) {
  try {
    setLoading(true);
    await request(`/tasks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ completed })
    });
    await refreshTasks();
  } catch (err) {
    setStatus(err?.message || "Failed to update task", "error");
  } finally {
    setLoading(false);
    render();
  }
}

async function remove(id) {
  try {
    setLoading(true);
    await request(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshTasks();
  } catch (err) {
    setStatus(err?.message || "Failed to delete task", "error");
  } finally {
    setLoading(false);
    render();
  }
}

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = (els.titleInput.value || "").trim();
  if (!title) {
    setStatus("Please enter a title.", "error");
    return;
  }
  addNewTask(title);
});

els.filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.filter = btn.dataset.filter || "all";
    for (const b of els.filterButtons) b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    render();
  });
});

els.list.addEventListener("click", (e) => {
  const li = e.target.closest("li.task");
  if (!li) return;
  const id = li.dataset.id;
  if (!id) return;

  if (e.target.matches("button.task__delete")) {
    remove(id);
  }
});

els.list.addEventListener("change", (e) => {
  const li = e.target.closest("li.task");
  if (!li) return;
  const id = li.dataset.id;
  if (!id) return;

  if (e.target.matches("input.task__toggle")) {
    toggleTask(id, e.target.checked);
  }
});

refreshTasks();

