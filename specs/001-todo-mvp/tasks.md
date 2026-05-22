---
description: "Task list for Korean Todo App MVP — feature 001-todo-mvp"
---

# Tasks: Korean Todo App MVP

**Input**: Design documents from `specs/001-todo-mvp/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Per spec/constitution, automated tests are NOT included in v1. Verification
is manual via `quickstart.md`.

**Organization**: Tasks grouped by user story. P1 stories (US1, US2, US3, US9) form the
MVP increment.

## Format: `[ID] [P?] [Story] Description`

- `[P]` — parallelizable (different files, no dependency on incomplete tasks)
- `[Story]` — user-story tag; setup/foundational/polish have no story tag
- Every task includes an exact file path

## Path Conventions

Repo root: `/Users/ydawn/Desktop/todo-app/`. Paths below are relative to that root.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold the Next.js project and bring in shared assets.

- [X] T001 Bootstrap Next.js TS App Router project in repo root:
  run `npx create-next-app@latest . --typescript --app --no-tailwind --no-eslint --no-src-dir --import-alias "@/*" --use-npm --yes`
  inside `/Users/ydawn/Desktop/todo-app`. Produces `package.json`, `tsconfig.json`,
  `next.config.ts`, `app/layout.tsx`, `app/page.tsx`, `.gitignore`, etc.
  Verify `npm run dev` boots an empty page.
- [X] T002 [P] Copy prototype style files into `app/styles/`:
  `cp /tmp/design_fetch/todo/project/styles/{tokens.css,app.css,fonts.css} app/styles/`.
- [X] T003 [P] Copy `PretendardVariable.ttf` to `public/fonts/`:
  `mkdir -p public/fonts && cp /tmp/design_fetch/todo/project/styles/PretendardVariable.ttf public/fonts/`.
- [X] T004 Patch `app/styles/fonts.css` so the `@font-face` for Pretendard Variable
  loads from `/fonts/PretendardVariable.ttf` (not `./PretendardVariable.ttf`).
- [X] T005 Replace `app/layout.tsx` so it: sets `<html lang="ko">`, exports
  `metadata = { title: "todo · 오늘 할 일에 집중하세요" }`, imports
  `./styles/fonts.css`, `./styles/tokens.css`, `./styles/app.css` in that order.
  Body content: `<body>{children}</body>`.
- [X] T006 Replace `app/page.tsx` to render `<TodoApp />` (server component that
  imports the client `TodoApp`). Mark `TodoApp` import as `dynamic` only if
  needed for hydration; default static import is fine since `TodoApp` itself
  is `"use client"`.

**Checkpoint**: `npm run dev` shows an empty styled page with fonts loaded and the
Pretendard font visible in DevTools → Network. No 404s on font.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain types, data, helpers, icons, and the empty `TodoApp` shell that
every user story depends on.

**⚠️ CRITICAL**: No user-story work begins until this phase is complete.

- [X] T007 [P] Create `lib/types.ts` with the canonical type set from
  `data-model.md`: `CategoryId`, `Priority`, `Subtask`, `Todo`, `View`, `AppSettings`.
- [X] T008 [P] Create `lib/data.ts`: export `CATEGORIES` (5 items), `PRIORITY`
  (4 keys), and `seedTodos(today: Date): Todo[]` that builds the 20 prototype
  todos with `due` derived from `today` using the same relative offsets as
  `/tmp/design_fetch/todo/project/src/data.js`. Use a local `iso(d)` and
  `offset(days)` matching the prototype.
- [X] T009 [P] Create `lib/helpers.ts`: port `KO_MONTHS`, `KO_WEEKDAYS`,
  `parseDate`, `daysBetween`, `formatDueRelative`, `formatDueLong`, `getViewTodos`
  from `/tmp/design_fetch/todo/project/src/helpers.js`. Add TypeScript types.
- [X] T010 Create `lib/storage.ts`: `loadTodos()`, `saveTodos(todos: Todo[])`,
  `loadTweaks()`, `saveTweaks(s: AppSettings)`, `loadAuthed()`, `saveAuthed(v: boolean)`,
  `STORAGE_KEYS` constant. All readers guard with `typeof window === "undefined"`.
  Validation: drop unknown category fallback to `"personal"`, priority out of
  range fallback to `3`, malformed `due` fallback to `""` (per data-model.md).
- [X] T011 Create `components/Icons.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/icons.jsx` as a named export `Icons` object
  (all 25+ icons). Replace JSX `<svg>` props with React types. Export
  `IconProps` if useful.
- [X] T012 Create `components/TodoApp.tsx` scaffold (`"use client"`):
  state hooks (`authed`, `view`, `todos`, `selectedId`, `showAdd`, `dark`,
  `sidebarCollapsed`, `sidebarWidth`, `isTablet`, `tabletDetailOpen`),
  `useEffect` hydration that calls `loadTodos`/`loadTweaks`/`loadAuthed` on
  mount and seeds if `todos` is null, `useEffect` to apply dark class +
  `data-theme` attribute to `documentElement`, custom-event listener for
  `openAddTodo`, resize listener for tablet breakpoint, empty render returning
  `null` for now (filled by later tasks).

**Checkpoint**: `npx tsc --noEmit` reports 0 errors. App still renders blank but
hydration code paths run without console errors.

---

## Phase 3: User Story 1 — Today view + completion (Priority: P1) 🎯 MVP

**Goal**: User can open the app, see "오늘" todos, and toggle completion.

**Independent Test**: Quickstart US1 steps 1–6 all pass.

### Implementation for User Story 1

- [X] T013 [US1] Create `components/Sidebar.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/Sidebar.jsx`. Replace `window.AppData.CATEGORIES`
  with `import { CATEGORIES } from "@/lib/data"`, `window.Icons` with
  `import { Icons } from "@/components/Icons"`. Props: `view`, `onView`, `todos`,
  `sidebarWidth`, `sidebarCollapsed`, `onToggleSidebar`, `accent` (constant
  string `"#1571F3"`). Use `dispatchEvent(new CustomEvent("openAddTodo"))` for
  `+` button.
- [X] T014 [US1] Create `components/TodoList.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/TodoList.jsx`. Replace `window.AppHelpers.getViewTodos`
  with imported helper. Props: `todos`, `view`, `selectedId`, `onSelect`,
  `onToggle`, `onAdd`, `headerRight`. Include the `TodoRow` inner component.
  Use today derived from `new Date()` (call `iso(new Date())` once at top of
  render).
- [X] T015 [US1] Render Sidebar + TodoList inside `TodoApp` for the
  default `view === "today"` case. Wire `onSelect` → `setSelectedId`, `onToggle`
  → flip `t.done` in `todos`, both triggering `saveTodos`. Also wire the
  header's dark-toggle + bell button as `headerActions` JSX (re-used by every
  view).

**Checkpoint**: Today view renders seeded todos. Clicking a checkbox toggles done
and persists. Quickstart US1 passes.

---

## Phase 4: User Story 2 — Add todo (Priority: P1)

**Goal**: User can create new todos via the modal.

**Independent Test**: Quickstart US2 steps 1–4 pass.

### Implementation for User Story 2

- [X] T016 [US2] Create `components/AddModal.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/AddModal.jsx`. Props: `open`, `onClose`,
  `onAdd`. Replace `window.AppData.CATEGORIES`/`PRIORITY` with imports. New
  todo `id = "t" + Date.now()`. Use `iso(new Date())` for `createdAt`.
- [X] T017 [US2] In `TodoApp`, render `<AddModal open={showAdd}
  onClose={() => setShowAdd(false)} onAdd={addTodo} />`. Implement `addTodo`:
  prepend to `todos`, `setSelectedId(new.id)`, persist via `saveTodos`. The
  `openAddTodo` event listener (already wired in T012) sets `showAdd=true`.

**Checkpoint**: Add modal opens, accepts input, new todos appear in list and
persist. Quickstart US2 passes.

---

## Phase 5: User Story 3 — View filters (Priority: P1)

**Goal**: All 9+ views (today, upcoming, overdue, completed, inbox, cat:*) filter
correctly with date grouping in upcoming and reverse-chrono in completed.

**Independent Test**: Quickstart US3 steps 1–4 pass; counts match.

### Implementation for User Story 3

- [X] T018 [US3] Confirm `TodoList.tsx` correctly handles every `view` value:
  delegate filtering to `getViewTodos`. For `upcoming`, group by `due` date and
  insert a header row per date (port from prototype). For `completed`, reverse-
  chrono by `createdAt`. Verify the empty-state message renders cleanly when
  the filtered list is empty.
- [X] T019 [US3] Ensure `Sidebar.tsx` counts each view's todos for the small
  number badge (uses the same `getViewTodos` call); category items show count
  only for non-zero categories per prototype.

**Checkpoint**: Switching every sidebar item shows correct list and matching count.
Quickstart US3 passes.

---

## Phase 6: User Story 4 — Detail panel editing (Priority: P2)

**Goal**: Inline edit title/note, manage subtasks, delete from detail pane.

**Independent Test**: Quickstart US4 steps 1–5 pass.

### Implementation for User Story 4

- [X] T020 [US4] Create `components/TodoDetail.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/TodoDetail.jsx` including `DetailRow`. Props:
  `todo`, `onChange`, `onClose`, `onDelete`, `overlay`. Inline-edit title with
  `contentEditable` or controlled input matching prototype behavior.
- [X] T021 [US4] In `TodoApp`, render `<TodoDetail />` next to `<TodoList />` for
  list-style views. Wire `onChange` → `updateTodo` (replace by id; persist),
  `onDelete` → `deleteTodo` (filter out; clear selectedId; persist).

**Checkpoint**: Detail edits persist. Quickstart US4 passes.

---

## Phase 7: User Story 5 — Calendar view (Priority: P2)

**Goal**: Monthly grid + day-detail right pane.

**Independent Test**: Quickstart US5 steps 1–3 pass.

### Implementation for User Story 5

- [X] T022 [US5] Create `components/CalendarView.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/CalendarView.jsx`. Props: `todos`,
  `onSelect`, `selectedId`, `headerRight`. Replace globals with imports.
- [X] T023 [US5] In `TodoApp`, when `view === "calendar"`, render
  `<CalendarView />` in place of `<TodoList />` + `<TodoDetail />`.

**Checkpoint**: Calendar grid renders with category pills and day-detail clicks
work. Quickstart US5 passes.

---

## Phase 8: User Story 6 — Stats view (Priority: P3)

**Goal**: 4 metric cards, 7-day bar chart, category distribution, priority donut.

**Independent Test**: Quickstart US6 steps 1–2 pass.

### Implementation for User Story 6

- [X] T024 [US6] Create `components/StatsView.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/StatsView.jsx` (incl. `StatBox`,
  `PriorityDonut`). Replace globals with imports.
- [X] T025 [US6] In `TodoApp`, when `view === "stats"`, render `<StatsView />`.

**Checkpoint**: Stats render and numbers match data. Quickstart US6 passes.

---

## Phase 9: User Story 7 — Dark mode (Priority: P2)

**Goal**: Theme toggle persists.

**Independent Test**: Quickstart US7 steps 1–3 pass.

### Implementation for User Story 7

- [X] T026 [US7] In `TodoApp`'s `headerActions` (already in T015), confirm the
  dark-toggle button calls a `setDark` callback that updates state, applies
  the `dark` class + `data-theme` to `documentElement`, and persists via
  `saveTweaks`. The `applyDark` effect from T012 already runs on state change.

**Checkpoint**: Dark mode toggles and persists. Quickstart US7 passes.

---

## Phase 10: User Story 8 — Mock NAVER login (Priority: P2)

**Goal**: Login screen on first visit, skipped after authed.

**Independent Test**: Quickstart US8 steps 1–3 pass.

### Implementation for User Story 8

- [X] T027 [US8] Create `components/Login.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/Login.jsx`. Single prop: `onLogin`. The
  NAVER button + form submit both call `onLogin()`.
- [X] T028 [US8] In `TodoApp`, gate the desktop+mobile UI on `authed`. If
  `!authed`, render `<Login onLogin={() => { setAuthed(true); saveAuthed(true); }} />`
  and nothing else. Hydration: load authed from storage on mount; default to
  `false` so first-time visitors see the login screen.

**Checkpoint**: Login flow + persistence works. Quickstart US8 passes.

---

## Phase 11: User Story 9 — Responsive (Priority: P1)

**Goal**: Desktop / tablet overlay / mobile single-column behaviors match the
prototype.

**Independent Test**: Quickstart US9 steps 1–3 pass at three viewport widths.

**Dependency note**: This story consumes components built in US1–US6 for the
mobile-specific views (detail, calendar, stats). It must therefore run after
US5 and US6.

### Implementation for User Story 9

- [X] T029 [US9] Create `components/MobileApp.tsx` (`"use client"`): port
  `/tmp/design_fetch/todo/project/src/MobileApp.jsx` including `MobileDetail`,
  `MobileCalendar`, `MobileStats`. Props: `todos`, `setTodos`, `view`, `setView`,
  `selectedId`, `setSelectedId`, `onAdd`, `onLogout`, `dark`, `setDark`.
- [X] T030 [US9] In `TodoApp`, render `<MobileApp ... />` alongside the desktop
  app-shell (the prototype's CSS hides the desktop shell below 880px and the
  mobile shell above 880px). Wire `onLogout` → `setAuthed(false) + saveAuthed(false)`.
- [X] T031 [US9] Confirm tablet overlay: when `isTablet && tabletDetailOpen &&
  selected`, render `<div className="detail-overlay-backdrop" onClick={() =>
  setTabletDetailOpen(false)} />` and pass `overlay={true}` to `<TodoDetail />`.
  `handleSelect(id)` sets `tabletDetailOpen=true` on tablet width.

**Checkpoint**: All three breakpoints behave per prototype. Quickstart US9 passes.

---

## Phase 12: Polish & Cross-Cutting

**Purpose**: Final validation, type check, and walkthrough.

- [X] T032 Run `npx tsc --noEmit` and fix any remaining type errors.
- [X] T033 Run `npm run dev` and walk through every section of
  `specs/001-todo-mvp/quickstart.md`. Record any failures inline as new tasks
  T034+ before declaring done.
- [X] T034 [P] Manually verify each Success Criterion (SC-001 through SC-006)
  in `spec.md` against the running app. Note observations in a comment block
  at the bottom of `tasks.md`.

---

## Dependencies & Execution Order

### Phase dependencies

- Setup (Phase 1) → blocks everything.
- Foundational (Phase 2) → blocks all user-story phases.
- US1 (Phase 3) → MVP backbone; US2/US3 build on the same TodoList/Sidebar.
- US4 (Phase 6), US5 (Phase 7), US6 (Phase 8), US7 (Phase 9), US8 (Phase 10)
  can begin after Foundational; they're independent of each other.
- US9 (Phase 11) → depends on US1, US4, US5, US6 to provide the component
  surfaces it embeds in the mobile shell.
- Polish (Phase 12) → after all user-stories complete.

### Parallel opportunities

- T002, T003 (asset copies) in parallel.
- T007, T008, T009, T011 (independent file creates) in parallel.
- After Foundational, US4–US8 implementation tasks can run in parallel by
  different contributors (different component files).

### Parallel Example: Foundational

```text
[P] T007 lib/types.ts
[P] T008 lib/data.ts
[P] T009 lib/helpers.ts
[P] T011 components/Icons.tsx
```

T010 (`lib/storage.ts`) imports types from T007, so it runs after T007.
T012 (`components/TodoApp.tsx`) imports from all of the above, so it runs last.

---

## Implementation Strategy

### MVP First (US1 + US2 + US3 + US9 at minimum widths)

1. Phase 1 Setup.
2. Phase 2 Foundational.
3. Phase 3 US1, Phase 4 US2, Phase 5 US3 → smoke-test the today/add/views flow.
4. Phase 11 US9 (at least the desktop and mobile shells, even if MobileCalendar
   and MobileStats are stubs for now).
5. Stop here for an honest MVP demo if needed.

### Incremental Delivery

1. MVP (above).
2. US4 (detail edit) → US5 (calendar) → US7 (dark) → US8 (login) → US6 (stats).
3. Polish.

### Single-developer order (recommended for this project)

Strict T001 → T034. The dependency graph is small enough that linear execution
is simplest.

---

## Notes

- `[P]` tasks touch disjoint files.
- Per constitution, automated tests are out of scope; verification is manual via
  `quickstart.md`. Add tests only if a regression bites twice.
- Commit after each phase checkpoint, not after each task, to keep history
  scannable.
- Mark tasks `[X]` only when verified — not when the file is written.
- If a task surfaces new ambiguity, stop and add a Q to the spec rather than
  silently inventing behavior.
