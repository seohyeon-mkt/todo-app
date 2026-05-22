# Phase 0 Research: Korean Todo App MVP

All decisions for the technical context. No NEEDS CLARIFICATION markers were present;
this document captures rationale for each choice so future readers know what was and
wasn't considered.

## Decision: Next.js (App Router) over Vite or static prototype

- **Decision**: Use Next.js 14+ App Router.
- **Rationale**: User chose this in the planning conversation. App Router is the modern
  Next.js default. Even without server components (we use `"use client"` for everything
  data-bound), Next gives us a robust dev server, prod build, and routing primitive
  if the app ever grows past a single page.
- **Alternatives considered**:
  - Vite + React (TS or JS): Lighter, but rejected since the user explicitly asked for
    Next.js.
  - Keep the static HTML/UMD-React prototype: Rejected — type safety, persistence,
    and HMR are all worth more than the friction of converting.

## Decision: TypeScript

- **Decision**: TypeScript strict mode (Next.js create-next-app default).
- **Rationale**: User chose TS. Domain model (Todo, Subtask, View, Priority, CategoryId)
  benefits enormously from being typed once and used everywhere — this is the prototype's
  weakest area.
- **Alternatives considered**: JavaScript — rejected by user.

## Decision: localStorage for persistence

- **Decision**: All state (todos, authed flag, dark-mode/sidebar settings) lives in
  `localStorage` under three namespaced keys.
- **Rationale**: User chose this. Single user, single browser, no sync — localStorage's
  5–10MB cap is plenty for thousands of todos. Synchronous API is simple. No backend
  to design, deploy, or pay for.
- **Risk**: Hydration mismatch if state is read during SSR. Mitigated by wrapping all
  reads in `useEffect`, with components rendering defaults on first paint and updating
  after mount.
- **Alternatives considered**: IndexedDB (overkill, async), in-memory (no persistence,
  rejected by user), server DB (out of scope per constitution IV).

## Decision: Mock NAVER OAuth

- **Decision**: Login screen exists; the NAVER button calls `setAuthed(true)` and
  writes the flag to localStorage. No real OAuth flow.
- **Rationale**: User explicitly chose mock. Real OAuth needs a registered NAVER app,
  client ID/secret, redirect URI, and a session backend — all out of v1 scope.
- **Future**: If real auth is added later, the Login component is the only place that
  needs to change.

## Decision: No accent customization, blue only

- **Decision**: Drop the prototype's 5-accent picker. Use the default blue
  (`--color-accent: #1571F3`) only.
- **Rationale**: User chose this to reduce scope. The tweaks-panel's runtime CSS-variable
  override logic (`useEffect` that calls `setProperty` on `documentElement.style`) is
  removed. tokens.css's static `--color-accent` declaration is the single source.

## Decision: Drop tweaks-panel entirely

- **Decision**: `tweaks-panel.jsx` (525 LOC) is not ported.
- **Rationale**: It was built for the Claude Design hosting environment to expose live
  knobs to a host iframe via `postMessage`. In a real app there is no host iframe and
  no need for runtime knobs. Dark mode and sidebar collapse already have buttons in the
  header / sidebar; sidebar width tweaking is removed as a low-value knob.

## Decision: Plain CSS with prototype's tokens

- **Decision**: Import `tokens.css` and `app.css` from the prototype verbatim into
  `app/styles/`. No Tailwind, no CSS-in-JS.
- **Rationale**: Constitution I requires design fidelity, and the prototype's CSS is
  the source of truth. Translating to Tailwind would risk drift and add a build step
  that adds nothing.
- **Alternatives considered**: CSS Modules — rejected because the prototype uses
  global class names (`.app-shell`, `.todo-row`, etc.) and refactoring to per-component
  modules would touch every component for zero visual gain.

## Decision: Hardcoded "today" replaced with runtime today

- **Decision**: The prototype hardcodes `TODAY = new Date(2026, 4, 15)`. In the real
  app, the seed data is generated once at first launch (when localStorage is empty)
  using `new Date()` as the reference, with the same relative day offsets the prototype
  used. `getViewTodos`, `formatDueRelative`, etc. continue to accept a `todayStr` arg
  that the app computes once per render from `new Date()`.
- **Rationale**: A demo locked to May 15, 2026 is jarring. The seed offsets (`-5d`,
  `+1d`, etc.) carry the intent — preserve them, shift the anchor.
- **Risk**: A user crossing midnight mid-session sees "today" change. Acceptable; the
  app re-derives todayStr on every render and re-filters.

## Decision: Self-host Pretendard, defer woff2 conversion

- **Decision**: Copy `PretendardVariable.ttf` (≈3 MB) to `public/fonts/`. Patch
  `fonts.css` to reference `/fonts/PretendardVariable.ttf`.
- **Rationale**: One file, no CDN dependency, matches the prototype's intent.
- **Risk**: 3MB is heavy. Out of v1 scope to convert to woff2 (~1MB) — note in
  follow-ups.

## Decision: Sequential numbering for spec directories

- **Decision**: `specs/NNN-short-name/` (e.g., `specs/001-todo-mvp/`).
- **Rationale**: `init-options.json` was generated with `"branch_numbering": "sequential"`.
- **Alternatives considered**: timestamp — rejected by spec-kit default.
