"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, isoDay, PRIORITY } from "@/lib/data";
import type { CategoryId, Priority, Subtask, Todo } from "@/lib/types";
import { Icons } from "./Icons";

interface AddModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (todo: Todo) => void;
  todayStr: string;
}

function offsetFrom(today: Date, days: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return isoDay(d);
}

export default function AddModal({ open, onClose, onAdd, todayStr }: AddModalProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [due, setDue] = useState(todayStr);
  const [priority, setPriority] = useState<Priority>(3);
  const [category, setCategory] = useState<CategoryId>("work");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle("");
      setNote("");
      setDue(todayStr);
      setPriority(3);
      setCategory("work");
      setSubtasks([]);
      setShowAdvanced(false);
      const t = setTimeout(() => document.getElementById("add-title")?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [open, todayStr]);

  if (!open) return null;

  const submit = () => {
    if (!title.trim()) return;
    onAdd({
      id: `t${Date.now()}`,
      title: title.trim(),
      note: note.trim(),
      due,
      priority,
      category,
      done: false,
      subtasks: subtasks.filter((s) => s.title.trim()),
      createdAt: todayStr,
    });
    onClose();
  };

  const today = new Date();
  const quickDates = [
    { label: "오늘", v: todayStr },
    { label: "내일", v: offsetFrom(today, 1) },
    { label: "이번 주말", v: offsetFrom(today, 7 - today.getDay()) },
    { label: "다음 주", v: offsetFrom(today, 7) },
    { label: "없음", v: "" },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose} data-screen-label="04 Add modal">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "var(--color-accent-soft)", color: "var(--color-accent)",
              display: "grid", placeItems: "center",
            }}>
              <Icons.Plus size={18} stroke={2.2} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>새 할 일</div>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>제목만 적으면 받은편지함에 들어가요</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <Icons.Close size={18} />
          </button>
        </div>

        <div className="modal-body">
          <input
            id="add-title"
            className="tx-input"
            placeholder="무엇을 해야 하나요?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            style={{ height: 48, fontSize: 16, fontWeight: 500 }}
          />

          <textarea
            className="tx-input"
            placeholder="메모 (선택)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            style={{ resize: "vertical", minHeight: 64 }}
          />

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 6 }}>마감일</div>
            <div className="chip-row">
              {quickDates.map((q) => {
                const active = due === q.v;
                return (
                  <button
                    key={q.label}
                    onClick={() => setDue(q.v)}
                    style={{
                      height: 32, padding: "0 12px", borderRadius: 8,
                      border: `1px solid ${active ? "var(--color-accent)" : "var(--border)"}`,
                      background: active ? "var(--color-accent-soft)" : "var(--background)",
                      color: active ? "var(--color-accent-soft-foreground)" : "var(--foreground)",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      transition: "all 120ms",
                    }}
                  >
                    {q.label}
                  </button>
                );
              })}
              <input
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                style={{
                  height: 32, padding: "0 10px", borderRadius: 8,
                  border: "1px solid var(--border)", background: "var(--background)",
                  fontSize: 13, color: "var(--foreground)", fontFamily: "var(--font-sans)",
                  colorScheme: "light dark",
                }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 6 }}>우선순위</div>
              <div className="chip-row">
                {([1, 2, 3, 4] as Priority[]).map((p) => {
                  const active = priority === p;
                  const prio = PRIORITY[p];
                  return (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      style={{
                        height: 32, padding: "0 10px", borderRadius: 8,
                        border: `1px solid ${active ? prio.color : "var(--border)"}`,
                        background: active ? `${prio.color}1a` : "var(--background)",
                        color: active ? prio.color : "var(--foreground)",
                        fontSize: 12, fontWeight: 700, cursor: "pointer",
                        display: "inline-flex", alignItems: "center", gap: 4,
                      }}
                    >
                      <Icons.FlagFill size={12} />
                      P{p}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 6 }}>카테고리</div>
              <div className="chip-row">
                {CATEGORIES.map((c) => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCategory(c.id)}
                      style={{
                        height: 32, padding: "0 10px", borderRadius: 8,
                        border: `1px solid ${active ? c.color : "var(--border)"}`,
                        background: active ? `${c.color}1a` : "var(--background)",
                        color: active ? c.color : "var(--foreground)",
                        fontSize: 12, fontWeight: 600, cursor: "pointer",
                        display: "inline-flex", alignItems: "center", gap: 6,
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: 99, background: c.color }} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {!showAdvanced ? (
            <button
              onClick={() => setShowAdvanced(true)}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: 0,
                border: "none", background: "transparent",
                color: "var(--color-accent)", fontSize: 13, fontWeight: 600,
                cursor: "pointer", alignSelf: "flex-start",
              }}
            >
              <Icons.Plus size={14} /> 서브태스크 추가
            </button>
          ) : (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", marginBottom: 6 }}>서브태스크</div>
              {subtasks.map((s, i) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <div className="subtask-check" />
                  <input
                    className="tx-input"
                    placeholder="단계 입력"
                    value={s.title}
                    onChange={(e) => {
                      const next = [...subtasks];
                      next[i] = { ...s, title: e.target.value };
                      setSubtasks(next);
                    }}
                    style={{ height: 32, fontSize: 13 }}
                    autoFocus
                  />
                  <button
                    className="icon-btn icon-btn--sm"
                    onClick={() => setSubtasks(subtasks.filter((x) => x.id !== s.id))}
                  >
                    <Icons.Close size={14} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => setSubtasks([...subtasks, { id: `s${Date.now()}`, title: "", done: false }])}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "6px 0",
                  border: "none", background: "transparent",
                  color: "var(--muted-foreground)", fontSize: 13, fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                <Icons.Plus size={14} /> 단계 추가
              </button>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div style={{ flex: 1, fontSize: 12, color: "var(--muted-foreground)" }}>
            <kbd style={{
              padding: "2px 6px", border: "1px solid var(--border)", borderRadius: 4,
              background: "var(--background)", fontSize: 11, fontFamily: "var(--font-mono)",
            }}>↵</kbd> 빠른 추가
          </div>
          <button
            onClick={onClose}
            style={{
              height: 36, padding: "0 14px", borderRadius: 8,
              border: "1px solid var(--border)", background: "var(--background)",
              fontSize: 13, fontWeight: 600, cursor: "pointer", color: "var(--foreground)",
            }}
          >
            취소
          </button>
          <button
            onClick={submit}
            disabled={!title.trim()}
            style={{
              height: 36, padding: "0 16px", borderRadius: 8, border: "none",
              background: title.trim() ? "var(--color-accent)" : "var(--muted)",
              color: title.trim() ? "#fff" : "var(--muted-foreground)",
              fontSize: 13, fontWeight: 700, cursor: title.trim() ? "pointer" : "not-allowed",
            }}
          >
            추가
          </button>
        </div>
      </div>
    </div>
  );
}
