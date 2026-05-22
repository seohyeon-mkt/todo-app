"use client";

import type { ReactNode } from "react";
import { CATEGORIES, PRIORITY } from "@/lib/data";
import { formatDueLong, formatDueRelative } from "@/lib/helpers";
import type { Todo } from "@/lib/types";
import { Icons, type IconProps } from "./Icons";

interface TodoDetailProps {
  todo: Todo | undefined;
  onChange: (next: Todo) => void;
  onClose: () => void;
  onDelete: () => void;
  overlay: boolean;
  todayStr: string;
}

export default function TodoDetail({ todo, onChange, onClose, onDelete, overlay, todayStr }: TodoDetailProps) {
  if (!todo) {
    return (
      <aside className={`detail-pane desktop-only${overlay ? " is-overlay" : ""}`}>
        <div className="empty" style={{ paddingTop: 120 }}>
          <div className="empty-icon">
            <Icons.Note size={28} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>
            할 일을 선택해주세요
          </div>
          <div style={{ fontSize: 13 }}>
            왼쪽 목록에서 할 일을 클릭하면<br />
            상세 정보가 여기에 표시됩니다.
          </div>
        </div>
      </aside>
    );
  }

  const cat = CATEGORIES.find((c) => c.id === todo.category);
  const prio = PRIORITY[todo.priority];
  const isOverdue = !todo.done && !!todo.due && todo.due < todayStr;
  const subtasksTotal = todo.subtasks.length;
  const subtasksDone = todo.subtasks.filter((s) => s.done).length;

  return (
    <aside className={`detail-pane desktop-only${overlay ? " is-overlay" : ""}`}>
      <div className="detail-header">
        <button
          className={`todo-checkbox priority-${todo.priority} ${todo.done ? "is-checked" : ""}`}
          onClick={() => onChange({ ...todo, done: !todo.done })}
          style={{ width: 22, height: 22 }}
        >
          {todo.done && <Icons.Check size={14} stroke={3} />}
        </button>
        <div style={{ flex: 1, fontSize: 12, color: "var(--muted-foreground)", fontWeight: 600, letterSpacing: "0.02em" }}>
          {todo.done ? "완료됨" : (isOverdue ? "지연됨" : "진행중")}
        </div>
        <button className="icon-btn icon-btn--sm" onClick={onDelete} title="삭제">
          <Icons.Trash size={16} />
        </button>
        <button className="icon-btn icon-btn--sm" onClick={onClose} title="닫기">
          <Icons.Close size={16} />
        </button>
      </div>

      <div className="detail-body">
        <textarea
          className="detail-title-input"
          value={todo.title}
          onChange={(e) => onChange({ ...todo, title: e.target.value })}
          rows={2}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "4px 0" }}>
          <DetailRow label="마감일" icon={Icons.Calendar}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: isOverdue ? "var(--color-danger)" : "var(--foreground)" }}>
                {todo.due ? formatDueLong(todo.due) : "—"}
              </span>
              {todo.due && (
                <span className="pill" style={{
                  height: 22, padding: "0 8px", fontSize: 11,
                  background: isOverdue ? "var(--color-danger-soft)" : "var(--muted)",
                  color: isOverdue ? "var(--color-danger-soft-foreground)" : "var(--muted-foreground)",
                }}>
                  {formatDueRelative(todo.due, todayStr)}
                </span>
              )}
            </div>
          </DetailRow>

          <DetailRow label="우선순위" icon={Icons.Flag}>
            <span className="pill" style={{ background: `${prio.color}1a`, color: prio.color }}>
              <Icons.FlagFill size={12} />
              P{todo.priority} · {prio.label}
            </span>
          </DetailRow>

          <DetailRow label="카테고리" icon={Icons.Tag}>
            {cat ? (
              <span className="pill" style={{ background: `${cat.color}1a`, color: cat.color }}>
                <span className="dot" style={{ background: cat.color }} />
                {cat.label}
              </span>
            ) : (
              <span style={{ color: "var(--muted-foreground)" }}>—</span>
            )}
          </DetailRow>
        </div>

        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <div className="detail-section-title" style={{ marginBottom: 0 }}>서브태스크</div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
              {subtasksDone}/{subtasksTotal}
            </div>
          </div>
          {subtasksTotal > 0 && (
            <div style={{ height: 6, background: "var(--muted)", borderRadius: 99, overflow: "hidden", marginBottom: 10 }}>
              <div style={{
                height: "100%",
                width: `${(subtasksDone / subtasksTotal) * 100}%`,
                background: "var(--color-accent)",
                transition: "width 280ms cubic-bezier(0.16,1,0.3,1)",
              }} />
            </div>
          )}
          <div>
            {todo.subtasks.map((s) => (
              <div key={s.id} className="subtask-row">
                <button
                  className={`subtask-check ${s.done ? "is-checked" : ""}`}
                  onClick={() => onChange({
                    ...todo,
                    subtasks: todo.subtasks.map((x) => x.id === s.id ? { ...x, done: !x.done } : x),
                  })}
                >
                  {s.done && <Icons.Check size={12} stroke={3} />}
                </button>
                <input
                  className={`subtask-text ${s.done ? "is-done" : ""}`}
                  value={s.title}
                  onChange={(e) => onChange({
                    ...todo,
                    subtasks: todo.subtasks.map((x) => x.id === s.id ? { ...x, title: e.target.value } : x),
                  })}
                />
              </div>
            ))}
            <button
              onClick={() => onChange({
                ...todo,
                subtasks: [...todo.subtasks, { id: `s${Date.now()}`, title: "", done: false }],
              })}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 0", border: "none", background: "transparent",
                color: "var(--muted-foreground)", fontSize: 13, fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <Icons.Plus size={14} stroke={2} />
              서브태스크 추가
            </button>
          </div>
        </div>

        <div>
          <div className="detail-section-title">메모</div>
          <textarea
            className="tx-input"
            value={todo.note}
            onChange={(e) => onChange({ ...todo, note: e.target.value })}
            placeholder="이 할 일에 대한 메모를 추가하세요"
            style={{ minHeight: 96 }}
          />
        </div>

        <div style={{
          padding: "12px 0", borderTop: "1px solid var(--border-subtle)",
          display: "flex", justifyContent: "space-between",
          fontSize: 12, color: "var(--muted-foreground)",
        }}>
          <span>생성 · {todo.createdAt ? formatDueLong(todo.createdAt) : "—"}</span>
          <span>ID {todo.id}</span>
        </div>
      </div>
    </aside>
  );
}

interface DetailRowProps {
  label: string;
  icon: (p: IconProps) => React.ReactElement;
  children: ReactNode;
}

export function DetailRow({ label, icon: I, children }: DetailRowProps) {
  return (
    <div className="detail-row">
      <div className="detail-label">
        <I size={14} stroke={2} />
        {label}
      </div>
      <div className="detail-value">{children}</div>
    </div>
  );
}
