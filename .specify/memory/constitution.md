<!--
Sync Impact Report
==================
Version change: (initial) → 1.0.0
Modified principles: n/a (initial creation)
Added sections: Core Principles, Quality Standards, Development Workflow, Governance
Removed sections: none
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no change required (generic Constitution Check is compatible)
  - .specify/templates/spec-template.md ✅ no change required
  - .specify/templates/tasks-template.md ✅ no change required
  - .specify/templates/checklist-template.md ✅ no change required
Follow-up TODOs: none
-->

# Todo App Constitution

The Todo App is a Korean-language personal task manager built from a Claude Design
prototype. It must remain a focused, single-user, client-only product. These
principles govern every change.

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

### IV. Client-Only Persistence

State MUST persist via `localStorage` only. There is no backend, no API, no
server component for data. Network calls MUST NOT be introduced. The Next.js
build is a static client app; all data ops are synchronous in-browser. Initial
load MUST be SSR-safe: components that read `localStorage` MUST do so inside
`useEffect`, never during render.

Rationale: Scope discipline. Adding a backend is a different product; reject
the temptation in v1.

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
- **State**: React `useState` + `useEffect`. No Redux, Zustand, or other
  state libraries.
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

**Version**: 1.0.0 | **Ratified**: 2026-05-15 | **Last Amended**: 2026-05-15
