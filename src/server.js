import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tasksRouter } from "./tasks/tasks.router.js";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/tasks", tasksRouter);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "..", "public");

app.use(express.static(publicDir));

app.use((req, res) => {
  res.status(404).json({ error: { message: "Not Found" } });
});

app.use((err, _req, res, _next) => {
  const status = Number.isInteger(err?.status) ? err.status : 500;
  const message = typeof err?.message === "string" ? err.message : "Internal Server Error";

  res.status(status).json({ error: { message } });
});

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
const server = app.listen(port, () => {
  console.log(`Task Manager running at http://localhost:${port}`);
});

server.on("error", (err) => {
  if (err?.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Try: PORT=3001 npm start`);
    process.exit(1);
  }

  console.error(err);
  process.exit(1);
});
