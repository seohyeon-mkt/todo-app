import type { Todo, View } from "./types";

export const KO_MONTHS = [
  "1월", "2월", "3월", "4월", "5월", "6월",
  "7월", "8월", "9월", "10월", "11월", "12월",
];

export const KO_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function parseDate(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(a: string, b: string): number {
  const da = parseDate(a);
  const db = parseDate(b);
  if (!da || !db) return 0;
  return Math.round((da.getTime() - db.getTime()) / 86400000);
}

export function formatDueRelative(iso: string, todayStr: string): string {
  if (!iso) return "";
  if (iso === todayStr) return "오늘";
  const diff = daysBetween(iso, todayStr);
  if (diff === 1) return "내일";
  if (diff === -1) return "어제";
  if (diff > 0 && diff < 7) return `${diff}일 후`;
  if (diff < 0 && diff > -7) return `${-diff}일 지남`;
  const d = parseDate(iso);
  if (!d) return "";
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function formatDueLong(iso: string): string {
  if (!iso) return "";
  const d = parseDate(iso);
  if (!d) return "";
  return `${d.getFullYear()}년 ${KO_MONTHS[d.getMonth()]} ${d.getDate()}일 (${KO_WEEKDAYS[d.getDay()]})`;
}

export function getViewTodos(view: View, todos: Todo[], todayStr: string): Todo[] {
  if (view === "today") return todos.filter((t) => !t.done && t.due === todayStr);
  if (view === "upcoming") return todos.filter((t) => !t.done && !!t.due && t.due > todayStr);
  if (view === "overdue") return todos.filter((t) => !t.done && !!t.due && t.due < todayStr);
  if (view === "completed") return todos.filter((t) => t.done);
  if (view === "inbox") return todos.filter((t) => !t.done && !t.due);
  if (view.startsWith("cat:")) {
    const id = view.slice(4);
    return todos.filter((t) => t.category === id && !t.done);
  }
  return todos;
}
