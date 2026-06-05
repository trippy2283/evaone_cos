# EvaOne — AI Executive Operating System

A premium, dark-mode-first MVP that combines projects, tasks, documents, and a virtual executive boardroom into one calm workspace.

## Stack
- **Backend**: FastAPI + Motor + MongoDB
- **Frontend**: React 19 + React Router + Tailwind + shadcn/ui
- **Auth**: JWT in httpOnly cookies, bcrypt
- **AI**: Modular provider layer (mock by default; OpenAI/Anthropic/Gemini plug-in ready)

## Local Run
```bash
# Backend
cd /app/backend && pip install -r requirements.txt
# Backend runs via supervisor on :8001

# Frontend
cd /app/frontend && yarn install && yarn start
```

## Seeded Admin
- Email: `admin@evaone.ai`
- Password: `admin123`

## Key Endpoints (all under `/api`)
- `POST /auth/register|login|logout|refresh|forgot-password|reset-password`
- `GET  /auth/me`
- `GET  /dashboard/stats`
- `GET|POST|PATCH|DELETE /projects`
- `GET|POST|PATCH|DELETE /tasks`
- `GET|POST|PATCH|DELETE /documents`
- `GET|POST|DELETE /boardroom` and `POST /boardroom/ask`
- `GET|PATCH /settings`

## Deployment Notes
- Set `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGO_URL`, `DB_NAME`, `FRONTEND_URL` in `backend/.env`.
- Frontend reads `REACT_APP_BACKEND_URL` from `frontend/.env`.
- All API routes prefixed `/api` so they pass through the Kubernetes ingress to port 8001.

## Modules
Boardroom AI · Research AI · Creative AI · Productivity AI — togglable in Settings.

## License
Proprietary — © 2026 EvaOne.
