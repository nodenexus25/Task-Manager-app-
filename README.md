# Task Manager

Small full-stack Task Manager app with a REST API and a minimal frontend.

## Requirements

- Node.js 18+ (for `crypto.randomUUID()`).

## Setup

```bash
npm install
npm start
```

Open:

- http://localhost:3000
- If port 3000 is in use: `PORT=3001 npm start`

## Deployment Notes

- You can set a custom data directory with `TASKS_DATA_DIR=/path/to/writable/dir`.
- On serverless platforms with read-only deployment file systems, the app will attempt to use the OS temp directory (e.g. `/tmp`) automatically.
- If no writable directory is available, the app falls back to in-memory storage for the process lifetime.

## API

- `GET /tasks` → list tasks
- `POST /tasks` → create task `{ "title": "..." }`
- `PATCH /tasks/:id` → update `{ "completed": true }` (also supports `{ "title": "..." }`)
- `DELETE /tasks/:id` → delete

Responses are JSON:

- Success: `{ "data": ... }`
- Error: `{ "error": { "message": "..." } }`

## Persistence

Tasks are stored in `data/tasks.json` (created automatically on first run).

