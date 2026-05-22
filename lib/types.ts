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
  due: string;
  done: boolean;
  subtasks: Subtask[];
  createdAt: string;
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

export interface DayImage {
  id: string;
  imageDate: string; // ISO 'YYYY-MM-DD'
  storagePath: string;
  createdAt: string;
}

export type DayImageWithUrl = DayImage & { url: string };

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export interface PriorityDef {
  label: string;
  color: string;
}
