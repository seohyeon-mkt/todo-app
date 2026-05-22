"use client";

import { useMemo, useState, type ReactNode } from "react";
import { CATEGORIES, PRIORITY } from "@/lib/data";
import { formatDueRelative, getViewTodos, KO_MONTHS, KO_WEEKDAYS, parseDate } from "@/lib/helpers";
import type { Todo, View } from "@/lib/types";
import { Icons } from "./Icons";

type SortKey = "smart" | "priority" | "due" | "created";

interface TodoListProps {
  todos: Todo[];
  view: View;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onAdd: () => void;
  headerRight: ReactNode;
  todayStr: string;
}

export default function TodoList({
  todos, view, selectedId, onSelect, onToggle, onAdd, headerRight, todayStr,
}: TodoListProps) {
  const [sort, setSort] = useState<SortKey>("smart");
  const list = getViewTodos(view, todos, todayStr);

  const viewMeta = useMemo(() => {
    const d = parseDate(todayStr);
    const today = d
      ? `${KO_MONTHS[d.getMonth()]} ${d.getDate()}일 ${KO_WEEKDAYS[d.getDay()]}요일`
      : "";
    if (view === "today") return { title: "오늘", sub: today };
    if (view === "upcoming") return { title: "예정", sub: "다가오는 일정" };
    if (view === "overdue") return { title: "지연", sub: "기한이 지난 할 일을 다시 계획하세요" };
    if (view === "completed") return { title: "완료", sub: `지금까지 완료한 일 ${list.length}개` };
    if (view === "inbox") return { title: "받은편지함", sub: "기한 없이 들어온 할 일" };
    if (view.startsWith("cat:")) {
      const cat = CATEGORIES.find((c) => c.id === view.slice(4));
      return { title: cat?.label ?? "카테고리", sub: `${list.length}개의 진행중인 할 일`, color: cat?.color };
    }
    return { title: "할 일" };
  }, [view, list.length, todayStr]);

  const grouped = useMemo(() => {
    const sorted = [...list].sort((a, b) => {
      if (sort === "priority") return a.priority - b.priority;
      if (sort === "due") return (a.due || "9").localeCompare(b.due || "9");
      if (sort === "created") return b.createdAt.localeCompare(a.createdAt);
      if (a.priority !== b.priority) return a.priority - b.priority;
      return (a.due || "9").localeCompare(b.due || "9");
    });
    if (view !== "upcoming" && view !== "completed") {
      return [{ label: null as string | null, items: sorted }];
    }
    if (view === "upcoming") {
      const groups: Record<string, Todo[]> = {};
      sorted.forEach((t) => {
        const d = parseDate(t.due);
        if (!d) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(t);
      });
      return Object.keys(groups).sort().map((k) => {
        const d = parseDate(k);
        return {
          label: d
            ? `${KO_MONTHS[d.getMonth()]} ${d.getDate()}일 (${KO_WEEKDAYS[d.getDay()]}) · ${formatDueRelative(k, todayStr)}`
            : "",
          items: groups[k],
        };
      });
    }
    return [{ label: null as string | null, items: sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }];
  }, [list, sort, view, todayStr]);

  const sortLabel: Record<SortKey, string> = {
    smart: "스마트", priority: "우선순위", due: "마감일", created: "생성일",
  };
  const nextSort: Record<SortKey, SortKey> = {
    smart: "priority", priority: "due", due: "created", created: "smart",
  };

  return (
    <main className="list-pane">
      <header className="view-header">
        {viewMeta.color && (
          <span style={{ width: 12, height: 12, borderRadius: 99, background: viewMeta.color }} />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="view-title">{viewMeta.title}</div>
          {viewMeta.sub && <div className="view-subtitle" style={{ marginTop: 2 }}>{viewMeta.sub}</div>}
        </div>
        <div className="desktop-only" style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <button
            className="pill-button"
            onClick={() => setSort(nextSort[sort])}
            title="정렬 변경"
          >
            <Icons.Sort size={14} />
            {sortLabel[sort]}
          </button>
          <button className="pill-button" title="필터">
            <Icons.Filter size={14} /> 필터
          </button>
          <button className="icon-btn" title="더보기">
            <Icons.Dots size={18} />
          </button>
          {headerRight}
        </div>
      </header>

      <div className="list-scroll">
        {list.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <Icons.CheckCircle size={28} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>
              {view === "today" ? "오늘 할 일을 모두 끝냈어요"
                : view === "upcoming" ? "다가오는 일정이 없어요"
                : view === "overdue" ? "지연된 일이 없어요"
                : view === "completed" ? "아직 완료한 일이 없어요"
                : "여기는 비어있어요"}
            </div>
            <div style={{ fontSize: 13 }}>새 할 일을 추가해 다음 단계를 계획해보세요.</div>
            <button
              onClick={onAdd}
              style={{
                marginTop: 8, height: 36, padding: "0 16px",
                borderRadius: 8, border: "none",
                background: "var(--color-accent)", color: "#fff",
                fontWeight: 600, fontSize: 13, cursor: "pointer",
                display: "inline-flex", alignItems: "center", gap: 6,
              }}
            >
              <Icons.Plus size={14} /> 새 할 일
            </button>
          </div>
        ) : (
          grouped.map((g, gi) => (
            <div key={gi}>
              {g.label && <div className="todo-group-label">{g.label}</div>}
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {g.items.map((t) => (
                  <TodoRow
                    key={t.id}
                    todo={t}
                    selected={t.id === selectedId}
                    onSelect={() => onSelect(t.id)}
                    onToggle={() => onToggle(t.id)}
                    todayStr={todayStr}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

interface TodoRowProps {
  todo: Todo;
  selected: boolean;
  onSelect: () => void;
  onToggle: () => void;
  todayStr: string;
}

export function TodoRow({ todo, selected, onSelect, onToggle, todayStr }: TodoRowProps) {
  const cat = CATEGORIES.find((c) => c.id === todo.category);
  const prio = PRIORITY[todo.priority];
  const isOverdue = !todo.done && todo.due && todo.due < todayStr;
  const isToday = todo.due === todayStr;
  const subDone = todo.subtasks?.filter((s) => s.done).length || 0;
  const subTotal = todo.subtasks?.length || 0;

  return (
    <div
      className={`todo-row ${selected ? "is-selected" : ""}`}
      onClick={onSelect}
    >
      <button
        className={`todo-checkbox priority-${todo.priority} ${todo.done ? "is-checked" : ""}`}
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        title={`${prio.label} · 클릭해서 ${todo.done ? "되돌리기" : "완료"}`}
      >
        {todo.done && <Icons.Check size={14} stroke={3} />}
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className={`todo-title ${todo.done ? "is-done" : ""}`}>{todo.title}</div>
        {(todo.note || todo.due || subTotal > 0 || cat) && (
          <div className="todo-meta">
            {todo.due && (
              <span className={`meta-item ${isOverdue ? "is-overdue" : ""} ${isToday ? "is-today" : ""}`}>
                <Icons.Calendar size={12} stroke={2} />
                {formatDueRelative(todo.due, todayStr)}
              </span>
            )}
            {subTotal > 0 && (
              <span className="meta-item">
                <Icons.CheckCircle size={12} stroke={2} />
                {subDone}/{subTotal}
              </span>
            )}
            {todo.note && (
              <span className="meta-item">
                <Icons.Note size={12} stroke={2} />
              </span>
            )}
            {cat && (
              <span className="meta-item" style={{ marginLeft: "auto" }}>
                <span style={{ width: 8, height: 8, borderRadius: 99, background: cat.color }} />
                {cat.label}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
