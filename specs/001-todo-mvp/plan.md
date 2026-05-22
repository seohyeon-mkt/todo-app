# Implementation Plan: Korean Todo App MVP

**Branch**: `001-todo-mvp` | **Date**: 2026-05-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-todo-mvp/spec.md`

## Summary

Port the Claude Design HTML/React prototype at `/tmp/design_fetch/todo/` into a
production-ready Next.js App Router application. Preserve visual output pixel-for-pixel,
replace `window.AppData`/`AppHelpers`/`Icons` global namespaces with typed ES modules,
add localStorage persistence behind SSR-safe hydration, drop the design-tool `tweaks-panel`
and accent-color customization, mock NAVER OAuth as a single click.

## Technical Context

**Language/Version**: TypeScript 5.x (Next.js default), targeting ES2022.

**Primary Dependencies**: Next.js 14+ App Router, React 18, Pretendard Variable font
(self-hosted in `public/fonts/`).

**Storage**: Browser `localStorage`. Keys: `todo-app:todos`, `todo-app:authed`,
`todo-app:tweaks` (dark, sidebarCollapsed, sidebarWidth). No server state.

**Testing**: Manual functional verification per `quickstart.md`. Automated tests are
out of scope for v1 per constitution.

**Target Platform**: Modern evergreen browsers (Chrome/Edge/Safari/Firefox latest two
versions). Supports CSS `color-mix(in oklch, ...)` which is required for tokens.

**Project Type**: Single Next.js web app (no separate backend, no monorepo).

**Performance Goals**: First Contentful Paint <1s on cold load; view switches <100ms;
dark-mode toggle visually applied <100ms.

**Constraints**: No network calls. No third-party JS at runtime. localStorage
read/write only on client (post-mount).

**Scale/Scope**: Single-user. ~20 seeded todos to ~hundreds; localStorage cap (5–10MB)
is more than enough.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Design Fidelity | PASS | Plan ports prototype CSS files verbatim; all components render the same DOM structures. |
| II. Simplicity First | PASS | No abstractions added beyond ESM imports replacing `window.*`. Accent customization and tweaks-panel are dropped. |
| III. Type Safety at Boundaries | PASS | `lib/types.ts` defines the entire domain. Every component receives typed props. `tsc --noEmit` is part of verification. |
| IV. Client-Only Persistence | PASS | localStorage only. All reads gated by `useEffect`. No fetch/axios/etc. |
| V. Responsive by Construction | PASS | Prototype's media queries (1180px, 880px) ported verbatim; `MobileApp` component handles <880px. |

**Result**: All gates pass. Proceed to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-mvp/
├── plan.md              # This file
├── research.md          # Phase 0 — technology decisions
├── data-model.md        # Phase 1 — Todo/Subtask/Category/AppSettings entities
├── quickstart.md        # Phase 1 — end-to-end verification walkthrough
├── checklists/
│   └── requirements.md  # Spec-quality checklist (already complete)
└── tasks.md             # Phase 2 (created by /speckit-tasks)
```

### Source Code (repository root)

```text
todo-app/                            # repo root (this directory)
├── app/                             # Next.js App Router
│   ├── layout.tsx                   # Root layout; imports global CSS
│   ├── page.tsx                     # Renders <TodoApp />
│   └── styles/
│       ├── fonts.css                # Ported from prototype (font-face → /fonts path)
│       ├── tokens.css               # Ported verbatim
│       └── app.css                  # Ported verbatim
├── components/                      # All UI components (use client)
│   ├── TodoApp.tsx                  # Root component (state, routing, hydration)
│   ├── Login.tsx
│   ├── Sidebar.tsx
│   ├── TodoList.tsx                 # includes TodoRow
│   ├── TodoDetail.tsx               # includes DetailRow
│   ├── CalendarView.tsx
│   ├── StatsView.tsx                # includes StatBox, PriorityDonut
│   ├── AddModal.tsx
│   ├── MobileApp.tsx                # includes MobileDetail, MobileCalendar, MobileStats
│   └── Icons.tsx                    # Phosphor/Lucide-style SVG set
├── lib/
│   ├── types.ts                     # Todo, Subtask, Priority, CategoryId, View
│   ├── data.ts                      # CATEGORIES, PRIORITY, seedTodos(today)
│   ├── helpers.ts                   # parseDate, daysBetween, formatDue*, getViewTodos
│   └── storage.ts                   # loadTodos, saveTodos, loadTweaks, etc.
├── public/
│   └── fonts/
│       └── PretendardVariable.ttf   # Copied from prototype styles/
├── package.json
├── tsconfig.json
├── next.config.ts
└── .gitignore
```

**Structure Decision**: Single Next.js project at repo root (Option 1 in template).
No backend tier (constitution IV). No monorepo (single product, single team-of-one).

## Phase 0 — Research

Output: [research.md](./research.md)

All Technical Context fields above are decided; there are no NEEDS CLARIFICATION
markers. Research documents the rationale for each tech choice so future contributors
can re-evaluate.

## Phase 1 — Design Artifacts

Outputs:

- [data-model.md](./data-model.md) — Todo / Subtask / Category / Priority / View /
  AppSettings type definitions and validation rules.
- [quickstart.md](./quickstart.md) — End-to-end manual verification script tied to
  spec's user stories and success criteria.
- `contracts/` — **Skipped**. App exposes no external interfaces (no API, no library
  consumers, no CLI). Component prop shapes live in code alongside the components,
  not as separate contract docs.

### Agent context update

CLAUDE.md is updated with the plan path between `<!-- SPECKIT START -->` /
`<!-- SPECKIT END -->` markers.

## Constitution Re-Check (post-design)

Design artifacts above do not introduce new tech, new abstractions, or new
persistence layers. Constitution gates remain PASS.

## Complexity Tracking

No violations to justify.
