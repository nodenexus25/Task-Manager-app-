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


