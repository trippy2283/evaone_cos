# EvaOne — Product Requirements Document (Living)

## Original Problem Statement
Build EvaOne MVP — an AI Executive Operating System. A unified workspace combining specialized AI modules (Boardroom, Research, Creative, Productivity) with Dashboard, Projects, Documents, Tasks, Settings, and Auth. Dark-mode-first, Apple/OpenAI/Linear/Notion-inspired, premium and production-ready. Mobile-first responsive. Public-release MVP quality.

## Architecture
- **Backend**: FastAPI + Motor (async MongoDB), modular routers under `/api`. JWT auth in httpOnly cookies (access + refresh). bcrypt password hashing. Brute-force lockout. Admin seeding on startup.
- **Frontend**: React 19, React Router 7, axios (withCredentials), Tailwind + shadcn/ui, lucide-react icons, sonner toasts. Auth/Theme contexts. Mobile drawer sidebar, sticky glassy header.
- **AI**: Modular provider layer (`/app/backend/ai_provider.py`) — MVP uses deterministic mock with executive-style templates per role. Future providers (OpenAI/Anthropic/Gemini) drop in via the same `generate_boardroom(role, question)` interface.

## User Personas
- **Founder/Operator** — needs calm, fast workspace to think, plan, execute.
- **Solo executive/PM** — wants projects + tasks + docs in one place plus AI counsel.

## Core Requirements (static)
- Dashboard, Boardroom AI, Projects, Tasks, Documents, Settings
- Auth: signup, login, password reset, account settings
- Dark mode default, light mode optional
- Mobile responsive, accessible nav, fast loading
- Modular AI provider, module enable/disable

## What's Been Implemented (2026-02 / first finish)
- **Auth (JWT + cookies)**: register, login, logout, refresh, forgot/reset password, brute-force protection, admin seed.
- **Dashboard**: live stats (projects, tasks, urgent, docs, AI sessions), recent tasks/projects/documents, quick actions.
- **Projects**: CRUD, archive/restore, color, search, active/archived tabs.
- **Tasks**: CRUD, priority (low/medium/high/urgent), status (todo/in_progress/done), project filter, click-to-cycle status.
- **Documents**: CRUD, folders, full-text search (title+content), auto-save on blur, two-pane editor.
- **Boardroom AI**: 5 personas (CEO/COO/CFO/CTO/CMO) + ALL — premium avatars, history, delete (mocked AI).
- **Settings**: profile, theme dark/light, notifications, AI provider selector, modules toggle (boardroom/research/creative/productivity), privacy info.
- **UI/Design**: Outfit + Inter fonts, Obsidian (#0A0A0A) + white scheme, bento grid dashboard, glass header, mobile drawer.
- **Landing**: premium marketing-style hero with CTAs.

## Prioritized Backlog
### P1 — Next iterations
- Wire real AI providers (OpenAI/Anthropic/Gemini) via `emergentintegrations` and toggle in Settings.
- Research AI and Creative AI dedicated pages (currently the modules exist; only Boardroom has a full UI).
- Project detail page with linked tasks/docs/conversations.
- Markdown rendering for documents + rich editor.
- Task due-date picker (currently free-text).

### P2 — Polish
- Email delivery for password reset (currently logged to server console).
- Light theme polish — ensure all custom cards render correctly in light mode.
- Keyboard shortcuts (cmd+K command palette).
- Per-user activity feed on dashboard.

### Excluded for v1.0 (per spec)
- Marketplace, social network, crypto, autonomous agents, voice cloning, enterprise multi-user permissions, complex workflows, Slack integration.

## Test Status
- Backend pytest: 24/24 passing.
- Frontend E2E: 16/17 flows pass; Dashboard fresh-user blank issue fixed (now renders default layout immediately while stats load).
