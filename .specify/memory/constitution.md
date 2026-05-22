<!--
Sync Impact Report
==================
Version change: 1.0.0 → 2.0.0
Modified principles:
  - IV. Client-Only Persistence → IV. Supabase-Backed Persistence (redefined; backward incompatible)
Modified sections:
  - Intro paragraph (client-only → Supabase-backed)
  - Quality Standards (added Data layer; clarified State)
  - Development Workflow (added schema-migration rule)
Added sections: none
Removed sections: none
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no change required (generic Constitution Check, no persistence references)
  - .specify/templates/spec-template.md ✅ no change required
  - .specify/templates/tasks-template.md ✅ no change required
  - .specify/templates/checklist-template.md ✅ no change required
Follow-up TODOs:
  - TODO(001-todo-mvp): specs/001-todo-mvp/{spec,plan,research,data-model,quickstart}.md still
    describe localStorage persistence. Revise these when the Supabase data feature is specced;
    they are now inconsistent with Principle IV.
-->

# Todo App Constitution

The Todo App is a Korean-language personal task manager built from a Claude Design
prototype. It remains a focused, single-user product, persisting data through
Supabase. These principles govern every change.

## Core Principles

### I. Design Fidelity (NON-NEGOTIABLE)

The visual output MUST match the prototype at `/tmp/design_fetch/todo/project/`
under each documented breakpoint (desktop >1180px, tablet 880–1180px, mobile <880px).
Spacing, radius, typography, color, and motion tokens come from the prototype's
`tokens.css` and MUST NOT be redefined or aliased. Layout deviations require a
recorded rationale in the spec; silent re-styling is forbidden.

Rationale: This product is design-driven. Drift from the approved mocks dilutes
the only differentiator the prototype provides.

### II. Simplicity First

Ship the minimum code that satisfies the spec. No speculative abstractions, no
configuration knobs, no error handling for impossible states, no features not
explicitly listed in the spec. If a senior engineer would call it overcomplicated,
rewrite it. Reuse the prototype's helpers (`helpers.js`, `data.js`, `icons.jsx`)
verbatim where possible — port, do not redesign.

Rationale: This is a personal Todo app, not a platform. Every extra abstraction
adds maintenance cost without user value.

### III. Type Safety at Boundaries

The Todo domain model (`Todo`, `Subtask`, `Priority`, `CategoryId`, `View`) MUST
be defined once in TypeScript and used everywhere. Component props MUST be typed.
`any` is forbidden except when bridging untyped third-party APIs, in which case
the boundary MUST be wrapped in a typed function. `npx tsc --noEmit` MUST report
zero errors before any task is marked complete.

Rationale: A typed domain prevents the most common regression class (shape
mismatch) and makes the prototype's loose JS structure safe to evolve.

### IV. Supabase-Backed Persistence

State MUST persist through Supabase (project `lzkxrslatpimrcpqiila`); browser
`localStorage` is no longer the source of truth. All Supabase access MUST go
through the typed helpers in `utils/supabase/` — `client.ts` for Client
Components, `server.ts` for Server Components and Route Handlers. Components MUST
NOT call `createBrowserClient`/`createServerClient` directly elsewhere.

Secrets discipline: only `NEXT_PUBLIC_SUPABASE_URL` and the publishable key may
live in `.env.local`. Service-role or secret keys MUST NOT be committed or used
in client-reachable code. Row Level Security MUST be enabled on every table that
holds user data before that table is read from the client.

Schema changes MUST ship as Supabase migrations, never as ad-hoc dashboard edits
to tracked tables. SSR safety: Server Components read via `server.ts`; Client
Components that need auth or live data use `client.ts` inside effects/hooks,
never during render.

Rationale: The product now supports real accounts and cross-device sync. Supabase
provides auth and Postgres without a bespoke backend, so persistence,
authentication, and data access funnel through one typed, auditable layer.

### V. Responsive by Construction

Every screen MUST be functional and visually correct at all three breakpoints.
A change that improves desktop but degrades mobile (or vice-versa) is not done.
Tablet overlay behavior (880–1180px detail-as-overlay) MUST match the prototype.

Rationale: Mobile is a first-class target per the original design brief.

## Quality Standards

- **Language**: TypeScript (strict mode enabled per Next.js default).
- **Framework**: Next.js App Router. Use the `app/` directory; no `pages/`.
- **Styling**: Plain CSS with the prototype's tokens. No Tailwind, no CSS-in-JS
  library, no styled-components.
- **Data layer**: Supabase via `@supabase/supabase-js` and `@supabase/ssr`. All
  access goes through `utils/supabase/`. No other HTTP or data-fetching library.
- **State**: Local UI state via React `useState` + `useEffect`; server data via
  the Supabase clients. No Redux, Zustand, or other state libraries.
- **Tests**: Manual functional verification via the browser is mandatory before
  declaring complete. Automated tests are NOT required in v1; if added, they
  MUST NOT block the dev loop.
- **Linting**: Project follows Next.js ESLint defaults. Fix or justify every
  warning before merging.

## Development Workflow

- Each feature lives in `specs/NNN-short-name/` with `spec.md`, `plan.md`,
  `tasks.md`, and supporting docs.
- Tasks MUST be executed in the order tasks.md prescribes. Parallel `[P]` tasks
  may run together only when they touch disjoint files.
- Database schema changes ship as Supabase migrations committed alongside the
  feature that requires them.
- After finishing all tasks, run `npx tsc --noEmit` and `npm run dev`,
  then manually walk the verification checklist in `quickstart.md` (when present)
  or the plan's verification section.

## Governance

This constitution supersedes ad-hoc decisions. Amendments MUST:

1. Increment the version per semver: MAJOR for principle removal/redefinition,
   MINOR for new principles or materially expanded guidance, PATCH for wording
   or clarification.
2. Record a Sync Impact Report at the top of this file (HTML comment).
3. Propagate changes to dependent templates (plan/spec/tasks/checklist) in the
   same change.

Compliance review: Every plan MUST include a Constitution Check section that
explicitly maps proposed work against each principle. Violations MUST be
justified in writing or the plan MUST be revised.

**Version**: 2.0.0 | **Ratified**: 2026-05-15 | **Last Amended**: 2026-05-22
