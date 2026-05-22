# Phase 1 Data Model: Korean Todo App MVP

All entities are TypeScript types in `lib/types.ts`. Persisted in localStorage as JSON.

## Entities

### Todo

The primary entity representing a task.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `string` | yes | Stable unique id. Seed data uses `"t1"`–`"t20"`. New todos use `"t" + Date.now()`. |
| `title` | `string` | yes | Free-form Korean/English. No max length enforced; CSS truncates visually. |
| `note` | `string` | yes (may be `""`) | Free-form description. |
| `category` | `CategoryId` | yes | One of the 5 enum values. |
| `priority` | `Priority` | yes | 1 (urgent) – 4 (low). |
| `due` | `string` | yes (may be `""`) | ISO `YYYY-MM-DD`. Empty string ⇒ inbox (no due). |
| `done` | `boolean` | yes | Completion flag. |
| `subtasks` | `Subtask[]` | yes (may be `[]`) | Ordered. |
| `createdAt` | `string` | yes | ISO `YYYY-MM-DD`. Set at create time. |

### Subtask

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `string` | yes | Stable unique id within parent Todo. |
| `title` | `string` | yes | Free-form. |
| `done` | `boolean` | yes | |

### Category (constant, not user-mutable in v1)

| Field | Type | Notes |
|-------|------|-------|
| `id` | `CategoryId` | one of `"work" \| "personal" \| "study" \| "fitness" \| "hobby"` |
| `label` | `string` | Korean label (`"업무"`, `"개인"`, `"학습"`, `"운동"`, `"취미"`) |
| `color` | `string` | hex (`#1571F3`, `#A855F7`, `#27C961`, `#F97316`, `#EC4899`) |

### Priority (constant)

| Key | Label | Color |
|-----|-------|-------|
| 1 | 긴급 | `#EF1026` |
| 2 | 높음 | `#F97316` |
| 3 | 보통 | `#FFDC18` |
| 4 | 낮음 | `#9CA3AF` |

### AppSettings

Persisted under `todo-app:tweaks`.

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `dark` | `boolean` | `false` | |
| `sidebarCollapsed` | `boolean` | `false` | |
| `sidebarWidth` | `number` | `264` | px; only relevant when not collapsed. |

### AuthState

Persisted under `todo-app:authed` as a bare `"true"` / `"false"` string.

## TypeScript Definitions (canonical)

```ts
export type CategoryId = "work" | "personal" | "study" | "fitness" | "hobby";

export type Priority = 1 | 2 | 3 | 4;

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Todo {
  id: string;
  title: string;
  note: string;
  category: CategoryId;
  priority: Priority;
  due: string;          // "YYYY-MM-DD" or ""
  done: boolean;
  subtasks: Subtask[];
  createdAt: string;    // "YYYY-MM-DD"
}

export type View =
  | "today"
  | "upcoming"
  | "overdue"
  | "completed"
  | "inbox"
  | "calendar"
  | "stats"
  | `cat:${CategoryId}`;

export interface AppSettings {
  dark: boolean;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
}
```

## View → Filter mapping

The `getViewTodos(view, todos, todayStr)` helper applies these filters:

| View | Filter | Sort |
|------|--------|------|
| `today` | `!done && due === todayStr` | priority asc, then title |
| `upcoming` | `!done && due && due > todayStr` | due asc (grouped by date in UI) |
| `overdue` | `!done && due && due < todayStr` | due asc (oldest first) |
| `completed` | `done` | `createdAt` desc |
| `inbox` | `!done && !due` | priority asc, then createdAt desc |
| `cat:<id>` | `!done && category === id` | priority asc |
| `calendar`, `stats` | n/a (custom views) | n/a |

## Validation Rules

- `priority` ∈ {1, 2, 3, 4}. UI exposes a 4-way radio; out-of-range values from
  manual localStorage edits MUST default to `3` on load.
- `category` ∈ the 5 known IDs. Unknown values fall back to `"personal"` (silent
  repair).
- `due` MUST be either `""` or a valid `YYYY-MM-DD` parseable by `parseDate`. Invalid
  values are coerced to `""` (silent repair).
- `subtasks` array MAY be empty.
- localStorage corruption (non-JSON, missing fields): app falls back to seed data and
  logs once to console.

## State Transitions

- `done: false → true` (and reverse): on checkbox toggle; updates list/detail and
  triggers persistence.
- Creation: `addTodo` prepends to the array. New `id = "t" + Date.now()`.
- Deletion: `deleteTodo` filters out by `id`. Clears `selectedId` if it matched.
- Subtask CRUD: replace the parent Todo with a new object whose `subtasks` array is
  modified.
- Settings (`dark`, `sidebarCollapsed`, `sidebarWidth`): immediate write to
  localStorage on each change.
- Auth: `authed` flips on Login button click; cleared by Mobile menu's logout.

## Persistence Schema

```text
localStorage["todo-app:todos"]   = JSON.stringify(Todo[])
localStorage["todo-app:tweaks"]  = JSON.stringify(AppSettings)
localStorage["todo-app:authed"]  = "true" | "false" | (absent ⇒ false)
```

First-load contract: when `todo-app:todos` is absent, generate seed data via
`seedTodos(new Date())` and write it once. Subsequent loads always read from
localStorage.
