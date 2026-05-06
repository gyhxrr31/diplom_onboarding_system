# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack **Employee Onboarding System** (Russian-language UI). Frontend is React/TypeScript/Vite; backend is FastAPI/Python with async SQLAlchemy and PostgreSQL.

## Commands

### Frontend (`frontend/`)

Uses **pnpm** as the package manager.

```bash
pnpm dev          # Dev server at http://localhost:5173
pnpm build        # Production build → dist/
pnpm preview      # Preview production build
```

### Backend (root)

```bash
uvicorn app.main:app --reload   # Dev server at http://localhost:8000
pip install -r requirements.txt
```

### Docker (full stack)

```bash
docker compose up --build   # Starts db (5432), backend (8000), frontend (3000)
docker compose down
```

## Architecture

### Frontend (`frontend/src/app/`)

- **`App.tsx`** — Root component; manages auth state (token in `localStorage`) and defines core TypeScript types
- **`api/client.ts`** — Typed API client wrapping `fetch` with GET/POST/PATCH/PUT/DELETE; reads `VITE_API_BASE_URL` env var (defaults to `/api`)
- **`components/`** — Screen-level components: `LoginScreen`, `DashboardScreen`, `TasksList`, `CoursesList`, `DocumentsList`, `ThemeProvider`, `ThemeToggle`
- **`components/ui/`** — 60+ Radix UI primitives (pre-built, do not modify unless necessary)
- **`styles/`** — Tailwind v4 CSS (globals, theme variables, font imports)

Vite proxies `/api/*` → `http://localhost:8000` in dev.

### Backend (`app/`)

```
app/
  main.py          # FastAPI app, CORS, startup (creates DB tables), router includes
  config.py        # Settings from .env (DB URL, auth credentials, token)
  database.py      # Async SQLAlchemy engine + session, Base declarative model
  security.py      # Bearer token validation via hmac.compare_digest
  dependencies.py  # get_db() session dependency injection
  models/          # 11 SQLAlchemy ORM models
  schemas/         # Pydantic request/response models
  routers/         # 11 FastAPI route modules (auth, employees, tasks, courses, documents, …)
  services/        # Business logic layer called by routers
```

All DB I/O is async (`asyncpg` driver). Tables are auto-created on startup via `metadata.create_all` — no Alembic migrations used.

### Key Models

| Model | Notable fields |
|---|---|
| `Employee` | department_id, position_id, mentor_id, hire_date |
| `EmployeeTask` | status: `pending/in_progress/completed`, due_date, completed_at |
| `EmployeeDocument` | status: `pending/signed`, signed_at |
| `Course` → `CourseTopic` → `TopicVideo` | Hierarchical learning content |

### Authentication

Simple bearer token: the frontend sends `Authorization: Bearer <token>`. The backend compares it to `AUTH_TOKEN` from `.env` using `hmac.compare_digest`. Default dev token: `onboarding-dev-token`.

### Environment

Copy `.env` for local dev — it already contains working defaults (PostgreSQL credentials, admin login, auth token). `VITE_API_BASE_URL` in `frontend/.env` controls the API base for the frontend container.

## Tech Stack Notes

- **Tailwind v4** — uses `@tailwindcss/vite` plugin; no `tailwind.config.js`; theme variables are in `styles/theme.css`
- **pnpm workspaces** — `frontend/pnpm-workspace.yaml` exists; always use `pnpm` not `npm`/`yarn` inside `frontend/`
- **No test suite** — neither pytest nor Vitest is configured
- **No linter config** — no ESLint/Prettier config files present
