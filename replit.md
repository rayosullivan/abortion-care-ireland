# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This workspace contains the **Abortion Care Ireland Education Hub** — a production-quality multilingual educational platform about abortion care in Ireland for patients and clinicians.

### i18n / Multilingual Support

All UI strings are fully externalized via `react-i18next`. **6 languages** are fully supported:
- **en** – English (default)
- **ga** – Gaeilge (Irish)
- **pl** – Polish
- **ro** – Romanian
- **pt** – Portuguese
- **uk** – Ukrainian

**Translation keys include:**
- Navigation labels (nav.*)
- Mode toggle labels (mode.patient, mode.clinician)
- Urgent Help banner and modal (urgent.*, banner.*)
- Landing page hero/CTAs (landing.*)
- Chat page (chat.*)
- Red Flags page + ALL 15 symptom labels (redflags.*, symptom.*)
- Medications (medications.*)
- FAQs (faqs.*)
- Legislation title/note (legislation.*)
- Admin dashboard (admin.*)
- Footer (footer.*)

**Browser language detection**: `navigator.language` → `localStorage` → `'en'` fallback.

**Config**: `artifacts/abortion-care-hub/src/i18n/config.ts` (≈800 lines, all 6 languages)

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API)
- **Frontend**: React + Vite + TailwindCSS v4

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/           # Express API server (port 8080)
│   └── abortion-care-hub/    # React + Vite frontend
├── lib/                      # Shared libraries
│   ├── api-spec/             # OpenAPI spec + Orval codegen config
│   ├── api-client-react/     # Generated React Query hooks
│   ├── api-zod/              # Generated Zod schemas from OpenAPI
│   └── db/                   # Drizzle ORM schema + DB connection
├── scripts/                  # Utility scripts
│   └── src/seed-abortion-care.ts  # DB seed (17 sources, 30 FAQs, 12 topics, 2 meds)
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Abortion Care Ireland Education Hub Features

### Frontend (`artifacts/abortion-care-hub`)

- **Landing page**: Patient/Clinician mode selector, hero section
- **Chat** (`/chat`): AI assistant with SSE streaming, safety escalation, suggested prompts
- **Topics** (`/topics`, `/topics/:slug`): 12 educational topic cards + detail pages
- **Red Flags** (`/redflags`): 3-step symptom checker with urgent symptom detection
- **Legislation** (`/legislation`): Health (Regulation of Termination of Pregnancy) Act 2018 sections
- **Medications** (`/medications`): Mifepristone & Misoprostol with full clinical details
- **FAQs** (`/faqs`): Searchable accordion, filtered by patient/clinician mode
- **Admin** (`/admin`): Source Ingestion Dashboard — manage 17 knowledge base sources
- **Persistent UrgentHelpModal**: Emergency contacts (112, My Options 1800 828 010, Samaritans 116 123, Women's Aid 1800 341 900)

### Frontend tech
- **Routing**: Wouter
- **State**: Zustand (patient/clinician mode, language, urgentHelpOpen)
- **i18n**: i18next + react-i18next (en, ga, pl, ro, pt, uk)
- **Data fetching**: React Query + generated hooks from `@workspace/api-client-react`
- **Animations**: Framer Motion
- **Markdown**: react-markdown (for topic detail pages)
- **Icons**: Lucide React

### API Server (`artifacts/api-server`)

Routes at `/api`:
- `GET /api/health` — health check
- `POST /api/conversations` — create conversation
- `GET /api/conversations/:id/messages` — get messages
- `POST /api/conversations/:id/messages` — send message (SSE streaming)
- `GET /api/faqs` — list FAQs (query: `?lang=en&mode=patient`)
- `GET /api/topics` — list topics
- `GET /api/topics/:slug` — get single topic
- `GET /api/medications` — list medications (query: `?lang=en`)
- `POST /api/safety/check-red-flags` — red flag checker
- `POST /api/safety/events` — log safety events
- `GET /api/sources` — list knowledge sources (admin)
- `POST /api/sources` — add source (admin)
- `PUT /api/sources/:id` — update source (admin)
- `DELETE /api/sources/:id` — delete source (admin)

### AI Safety Architecture

- **Safety classifier** (`src/lib/safety-classifier.ts`): Deterministic keyword match BEFORE LLM call
- **System prompts** (`src/lib/system-prompts.ts`): Patient and clinician system prompts citing HSE/RCPI sources
- **SSE streaming**: `text/event-stream`, `data: {content}` chunks, `data: {done: true}` to terminate
- **Escalation**: Sends `[ESCALATION:category]` marker → frontend shows emergency contacts
- **AI model**: Uses `gpt-4o` via OpenAI; streaming with `max_completion_tokens`

### Database Schema

Tables: `conversations`, `messages`, `faqs`, `topics`, `medications`, `sources`, `safety_events`

Seed data (from official Irish sources):
- **17 sources**: HSE pages, RCPI guidelines, Irish Statute Book, Ipas, MSI
- **30 FAQs**: Patient & clinician questions
- **12 topics**: Legal framework, procedures, access, support
- **2 medications**: Mifepristone, Misoprostol

### Multilingual Support

Supported languages: English (en), Irish/Gaeilge (ga), Polish (pl), Romanian (ro), Portuguese (pt), Ukrainian (uk)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers
- Depends on: `@workspace/db`, `@workspace/api-zod`
- Dev: `pnpm --filter @workspace/api-server run dev`
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, openai, etc.)

### `artifacts/abortion-care-hub` (`@workspace/abortion-care-hub`)

React + Vite SPA. Proxies `/api` to `localhost:8080` in dev.

- Entry: `src/main.tsx`
- App: `src/App.tsx` — Wouter router, all page routes
- Store: `src/store/app-store.ts` — Zustand (mode, language, urgentHelpOpen)
- i18n: `src/i18n/config.ts` — i18next setup with 6 languages
- Chat streaming: `src/hooks/use-chat-stream.ts`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `drizzle.config.ts` — Drizzle Kit config
- Push schema: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into:
1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `scripts` (`@workspace/scripts`)

Utility scripts. Seed script: `pnpm --filter @workspace/scripts run seed-abortion-care`

## Database Seeding

The database is seeded with Irish-source-grounded content. Seeding runs **automatically on API server startup** if the database is empty (bootstrap check in `artifacts/api-server/src/lib/bootstrap.ts`).

To seed manually run: `pnpm run db:seed` from the workspace root (or `pnpm --filter @workspace/scripts run seed`).

Seed data in `scripts/src/seed-abortion-care.ts` (which calls helpers from `seed-multilingual.ts` and `seed-red-flags-and-irish.ts`):
- **17 sources** – HSE pages, RCPI guidelines, Irish Statute Book, Ipas, MSI Reproductive Choices
- **30+ FAQs** – patient & clinician questions in English + Irish (`ga`)
- **12 topics** – legal framework, medical abortion, surgical procedures, access, support, all in English + Irish
- **2 medications** – Mifepristone and Misoprostol with full clinical details, contraindications, dosing
- **15 red-flag pathways** – 6 emergency, 5 gp_urgent, 4 gp_routine; keyed to frontend canonical symptom IDs

Seed runner main file: `scripts/src/seed-abortion-care.ts`
- Imports and calls: `seedSources()`, `seedFaqs()`, `seedTopics()`, `seedMedications()`, `seedRedFlags()`, `seedIrishFaqs()`, `seedIrishTopics()`
