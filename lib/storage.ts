import { CATEGORIES } from "./data";
import type { AppSettings, CategoryId, Priority, Subtask, Todo } from "./types";

export const STORAGE_KEYS = {
  todos: "todo-app:todos",
  tweaks: "todo-app:tweaks",
  authed: "todo-app:authed",
} as const;

const DEFAULT_TWEAKS: AppSettings = {
  dark: false,
  sidebarCollapsed: false,
  sidebarWidth: 264,
};

const VALID_CATEGORIES = new Set<CategoryId>(CATEGORIES.map((c) => c.id));

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function sanitizeTodo(raw: unknown): Todo | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== "string" || typeof o.title !== "string") return null;

  const category: CategoryId = VALID_CATEGORIES.has(o.category as CategoryId)
    ? (o.category as CategoryId)
    : "personal";

  const rawPriority = Number(o.priority);
  const priority: Priority =
    rawPriority === 1 || rawPriority === 2 || rawPriority === 3 || rawPriority === 4
      ? (rawPriority as Priority)
      : 3;

  const due =
    typeof o.due === "string" && (o.due === "" || /^\d{4}-\d{2}-\d{2}$/.test(o.due))
      ? o.due
      : "";

  const subtasks: Subtask[] = Array.isArray(o.subtasks)
    ? o.subtasks
        .filter((s) => s && typeof s === "object")
        .map((s) => {
          const so = s as Record<string, unknown>;
          return {
            id: String(so.id ?? Math.random()),
            title: String(so.title ?? ""),
            done: Boolean(so.done),
          };
        })
    : [];

  return {
    id: o.id,
    title: o.title,
    note: typeof o.note === "string" ? o.note : "",
    category,
    priority,
    due,
    done: Boolean(o.done),
    subtasks,
    createdAt:
      typeof o.createdAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.createdAt)
        ? o.createdAt
        : "",
  };
}

export function loadTodos(): Todo[] | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(STORAGE_KEYS.todos);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const todos = parsed.map(sanitizeTodo).filter((t): t is Todo => t !== null);
    return todos;
  } catch {
    return null;
  }
}

export function saveTodos(todos: Todo[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos));
}

export function loadTweaks(): AppSettings {
  if (!isBrowser()) return DEFAULT_TWEAKS;
  const raw = window.localStorage.getItem(STORAGE_KEYS.tweaks);
  if (!raw) return DEFAULT_TWEAKS;
  try {
    const parsed = JSON.parse(raw);
    return {
      dark: Boolean(parsed?.dark),
      sidebarCollapsed: Boolean(parsed?.sidebarCollapsed),
      sidebarWidth:
        typeof parsed?.sidebarWidth === "number" &&
        parsed.sidebarWidth >= 200 &&
        parsed.sidebarWidth <= 400
          ? parsed.sidebarWidth
          : 264,
    };
  } catch {
    return DEFAULT_TWEAKS;
  }
}

export function saveTweaks(s: AppSettings): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.tweaks, JSON.stringify(s));
}

export function loadAuthed(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem(STORAGE_KEYS.authed) === "true";
}

export function saveAuthed(v: boolean): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.authed, v ? "true" : "false");
}
