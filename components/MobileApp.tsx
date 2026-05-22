"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES, isoDay, PRIORITY } from "@/lib/data";
import { attachDayImage, listMonthImages, removeDayImage, validateImageFile } from "@/lib/dayImages";
import { formatDueRelative, getViewTodos, KO_MONTHS, KO_WEEKDAYS, parseDate } from "@/lib/helpers";
import type { DayImageWithUrl, Todo, View } from "@/lib/types";
import { Icons } from "./Icons";
import { TodoRow } from "./TodoList";
import { StatBox } from "./StatsView";

interface MobileAppProps {
  todos: Todo[];
  setTodos: (updater: (prev: Todo[]) => Todo[]) => void;
  view: View;
  setView: (v: View) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  onAdd: () => void;
  onLogout: () => void;
  dark: boolean;
  setDark: (v: boolean) => void;
  todayStr: string;
  today: Date;
}

export default function MobileApp({
  todos, setTodos, view, setView, selectedId, setSelectedId, onAdd, onLogout, dark, setDark, todayStr, today,
}: MobileAppProps) {
  const selected = todos.find((t) => t.id === selectedId);
  const listView: View = view === "calendar" || view === "stats" ? "today" : view;
  const list = getViewTodos(listView, todos, todayStr);

  const toggle = (id: string) =>
    setTodos((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const updateTodo = (next: Todo) =>
    setTodos((ts) => ts.map((t) => (t.id === next.id ? next : t)));

  const viewLabel: Partial<Record<View, string>> = {
    today: "오늘", upcoming: "예정", overdue: "지연", completed: "완료",
    inbox: "받은편지함", calendar: "캘린더", stats: "통계",
  };

  const tabs: Array<{ id: View; label: string; icon: (p: { size?: number; stroke?: number }) => React.ReactElement }> = [
    { id: "today", label: "오늘", icon: Icons.Sun },
    { id: "upcoming", label: "예정", icon: Icons.CalendarClock },
    { id: "calendar", label: "캘린더", icon: Icons.Calendar },
    { id: "stats", label: "통계", icon: Icons.ChartBar },
    { id: "inbox", label: "편지함", icon: Icons.Inbox },
  ];

  return (
    <div className="mobile-only" style={{ flexDirection: "column", width: "100%", height: "100%", position: "relative", background: "var(--background)" }} data-screen-label="Mobile">
      <div className="mobile-topbar">
        <div className="brand-mark" style={{ width: 28, height: 28 }}>
          <Icons.Logo size={16} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>{viewLabel[view] ?? "todo"}</div>
          <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
            {view === "today" && `${list.length}개의 할 일`}
            {view === "upcoming" && "다가오는 일정"}
            {view === "overdue" && "기한이 지난 일"}
            {view === "completed" && "완료한 일"}
            {view === "inbox" && "기한 없음"}
            {view === "calendar" && "월간 보기"}
            {view === "stats" && "지난 7일"}
          </div>
        </div>
        <button className="icon-btn" onClick={() => setDark(!dark)}>
          {dark ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
        </button>
        <button className="icon-btn" onClick={onLogout} title="로그아웃">
          <Icons.Close size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "8px 12px 80px" }}>
        {view === "calendar" ? (
          <MobileCalendar todos={todos} onSelectTodo={(id) => setSelectedId(id)} todayStr={todayStr} today={today} />
        ) : view === "stats" ? (
          <MobileStats todos={todos} todayStr={todayStr} today={today} />
        ) : list.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Icons.CheckCircle size={28} /></div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>여기는 비어있어요</div>
            <div style={{ fontSize: 13 }}>새 할 일을 추가해 시작해보세요.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {list.map((t) => (
              <TodoRow
                key={t.id}
                todo={t}
                selected={false}
                onSelect={() => setSelectedId(t.id)}
                onToggle={() => toggle(t.id)}
                todayStr={todayStr}
              />
            ))}
          </div>
        )}
      </div>

      {view !== "calendar" && view !== "stats" && (
        <button className="mobile-fab" onClick={onAdd}>
          <Icons.Plus size={22} stroke={2.4} />
        </button>
      )}

      <div className="mobile-tabbar">
        {tabs.map((t) => {
          const IconComp = t.icon;
          const active = view === t.id;
          return (
            <button
              key={t.id}
              className={`mobile-tab ${active ? "is-active" : ""}`}
              onClick={() => setView(t.id)}
            >
              <IconComp size={20} stroke={active ? 2 : 1.75} />
              {t.label}
            </button>
          );
        })}
      </div>

      {selected && (
        <>
          <div className="sheet-backdrop" onClick={() => setSelectedId(null)} />
          <div className="sheet">
            <div className="sheet-handle" />
            <MobileDetail
              todo={selected}
              onChange={updateTodo}
              onClose={() => setSelectedId(null)}
              onDelete={() => {
                setTodos((ts) => ts.filter((t) => t.id !== selected.id));
                setSelectedId(null);
              }}
              todayStr={todayStr}
            />
          </div>
        </>
      )}
    </div>
  );
}

interface MobileDetailProps {
  todo: Todo;
  onChange: (next: Todo) => void;
  onClose: () => void;
  onDelete: () => void;
  todayStr: string;
}

export function MobileDetail({ todo, onChange, onClose, onDelete, todayStr }: MobileDetailProps) {
  const cat = CATEGORIES.find((c) => c.id === todo.category);
  const prio = PRIORITY[todo.priority];

  return (
    <div style={{ padding: "16px 20px 32px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          className={`todo-checkbox priority-${todo.priority} ${todo.done ? "is-checked" : ""}`}
          onClick={() => onChange({ ...todo, done: !todo.done })}
          style={{ width: 22, height: 22 }}
        >
          {todo.done && <Icons.Check size={14} stroke={3} />}
        </button>
        <div style={{ flex: 1, fontSize: 12, color: "var(--muted-foreground)", fontWeight: 600 }}>
          {todo.done ? "완료됨" : "진행중"}
        </div>
        <button className="icon-btn icon-btn--sm" onClick={onDelete}><Icons.Trash size={16} /></button>
        <button className="icon-btn icon-btn--sm" onClick={onClose}><Icons.Close size={16} /></button>
      </div>

      <textarea
        className="detail-title-input"
        value={todo.title}
        onChange={(e) => onChange({ ...todo, title: e.target.value })}
        rows={2}
      />

      <div className="chip-row">
        {todo.due && (
          <span className="pill" style={{
            background: "var(--color-accent-soft)",
            color: "var(--color-accent-soft-foreground)",
          }}>
            <Icons.Calendar size={12} stroke={2} />
            {formatDueRelative(todo.due, todayStr)}
          </span>
        )}
        <span className="pill" style={{ background: `${prio.color}1a`, color: prio.color }}>
          <Icons.FlagFill size={11} /> P{todo.priority} · {prio.label}
        </span>
        {cat && (
          <span className="pill" style={{ background: `${cat.color}1a`, color: cat.color }}>
            <span className="dot" style={{ background: cat.color }} />
            {cat.label}
          </span>
        )}
      </div>

      {todo.subtasks.length > 0 && (
        <div>
          <div className="detail-section-title">서브태스크 {todo.subtasks.filter((s) => s.done).length}/{todo.subtasks.length}</div>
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
              <span className={`subtask-text ${s.done ? "is-done" : ""}`}>{s.title}</span>
            </div>
          ))}
        </div>
      )}

      {todo.note && (
        <div>
          <div className="detail-section-title">메모</div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--foreground)" }}>{todo.note}</div>
        </div>
      )}
    </div>
  );
}

interface MobileCalendarProps {
  todos: Todo[];
  onSelectTodo: (id: string) => void;
  todayStr: string;
  today: Date;
}

export function MobileCalendar({ todos, onSelectTodo, todayStr, today }: MobileCalendarProps) {
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(todayStr);

  const [images, setImages] = useState<Record<string, DayImageWithUrl>>({});
  const [attachError, setAttachError] = useState<string | null>(null);
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingDateRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listMonthImages(cursor.getFullYear(), cursor.getMonth())
      .then((loaded) => { if (!cancelled) setImages(loaded); })
      .catch((err) => {
        if (!cancelled) setAttachError(err instanceof Error ? err.message : "이미지를 불러오지 못했어요.");
      });
    return () => { cancelled = true; };
  }, [cursor]);

  function startAttach(iso: string) {
    pendingDateRef.current = iso;
    fileInputRef.current?.click();
  }

  async function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    const iso = pendingDateRef.current;
    pendingDateRef.current = null;
    if (!file || !iso) return;
    const validationError = validateImageFile(file);
    if (validationError) { setAttachError(validationError); return; }
    setAttachError(null);
    setBusyDate(iso);
    try {
      const img = await attachDayImage(iso, file);
      setImages((m) => ({ ...m, [iso]: img }));
    } catch (err) {
      setAttachError(err instanceof Error ? err.message : "이미지 첨부에 실패했어요.");
    } finally {
      setBusyDate(null);
    }
  }

  async function handleRemove(iso: string) {
    setAttachError(null);
    setBusyDate(iso);
    try {
      await removeDayImage(iso);
      setImages((m) => { const next = { ...m }; delete next[iso]; return next; });
    } catch (err) {
      setAttachError(err instanceof Error ? err.message : "이미지 삭제에 실패했어요.");
    } finally {
      setBusyDate(null);
    }
  }

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const startDay = monthStart.getDay();
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), i));

  const byDate: Record<string, Todo[]> = {};
  todos.forEach((t) => {
    if (t.due) {
      if (!byDate[t.due]) byDate[t.due] = [];
      byDate[t.due].push(t);
    }
  });

  const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const todaysList = (byDate[selectedDay] || []).sort((a, b) => a.priority - b.priority);
  const selDate = parseDate(selectedDay);
  const selImage = images[selectedDay];

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: "none" }}
        onChange={onFileChosen}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 4px 16px" }}>
        <button className="icon-btn icon-btn--sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
          <Icons.ChevronLeft size={18} />
        </button>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{cursor.getFullYear()}년 {KO_MONTHS[cursor.getMonth()]}</div>
        <button className="icon-btn icon-btn--sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
          <Icons.ChevronRight size={18} />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 8 }}>
        {KO_WEEKDAYS.map((w, i) => (
          <div key={w} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: i === 0 ? "var(--color-danger)" : i === 6 ? "var(--color-accent)" : "var(--muted-foreground)" }}>{w}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const iso = isoOf(d);
          const items = byDate[iso] || [];
          const isToday = iso === todayStr;
          const isSelected = iso === selectedDay;
          const img = images[iso];
          return (
            <button
              key={i}
              onClick={() => setSelectedDay(iso)}
              style={{
                aspectRatio: "1", display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 4,
                border: isSelected ? "2px solid var(--color-accent)" : "none",
                borderRadius: 8, cursor: "pointer",
                backgroundColor: isSelected && !img ? "var(--color-accent-soft)" : "transparent",
                backgroundImage: img ? `url(${img.url})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                color: isToday ? "var(--color-accent)" : "var(--foreground)",
                fontWeight: isToday ? 700 : 500, fontSize: 14,
                position: "relative", overflow: "hidden",
              }}
            >
              <span style={
                isToday ? {
                  background: "var(--color-accent)", color: "#fff",
                  width: 28, height: 28, borderRadius: 99,
                  display: "grid", placeItems: "center",
                } : img ? {
                  color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,0.7)",
                } : undefined
              }>{d.getDate()}</span>
              {items.length > 0 && (
                <div style={{ display: "flex", gap: 2 }}>
                  {items.slice(0, 3).map((t) => {
                    const c = CATEGORIES.find((cc) => cc.id === t.category);
                    return <span key={t.id} style={{ width: 4, height: 4, borderRadius: 99, background: c?.color || (img ? "#fff" : "var(--muted-foreground)") }} />;
                  })}
                </div>
              )}
              {busyDate === iso && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", display: "grid", placeItems: "center", color: "#fff", fontSize: 10 }}>…</div>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: "var(--subtle)", border: "1px solid var(--border)" }}>
        {selImage ? (
          <div style={{ marginBottom: 12 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 서명 URL, object-fit cover로 충분 */}
            <img src={selImage.url} alt="" style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8, display: "block" }} />
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button className="pill-button" style={{ flex: 1 }} onClick={() => startAttach(selectedDay)} disabled={busyDate === selectedDay}>이미지 교체</button>
              <button className="pill-button" style={{ flex: 1 }} onClick={() => handleRemove(selectedDay)} disabled={busyDate === selectedDay}>이미지 삭제</button>
            </div>
          </div>
        ) : (
          <button
            className="pill-button"
            style={{ width: "100%", marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
            onClick={() => startAttach(selectedDay)}
            disabled={busyDate === selectedDay}
          >
            <Icons.Image size={16} /> 이 날에 이미지 첨부
          </button>
        )}
        {attachError && (
          <div style={{ marginBottom: 12, padding: "8px 10px", borderRadius: 8, background: "var(--background)", color: "var(--color-danger)", fontSize: 12, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
            <Icons.AlertCircle size={13} />
            <span style={{ flex: 1 }}>{attachError}</span>
            <button onClick={() => setAttachError(null)} aria-label="닫기" style={{ border: "none", background: "none", cursor: "pointer", color: "inherit", display: "flex", padding: 0 }}>
              <Icons.Close size={12} />
            </button>
          </div>
        )}
        <div style={{ fontSize: 13, color: "var(--muted-foreground)", fontWeight: 600 }}>
          {selDate ? `${selDate.getMonth() + 1}월 ${selDate.getDate()}일` : ""} · {todaysList.length}개
        </div>
        {todaysList.length === 0 ? (
          <div style={{ marginTop: 8, fontSize: 13, color: "var(--muted-foreground)" }}>이 날엔 예정된 일이 없어요</div>
        ) : (
          <div style={{ marginTop: 8 }}>
            {todaysList.map((t) => (
              <TodoRow key={t.id} todo={t} selected={false} onSelect={() => onSelectTodo(t.id)} onToggle={() => { /* read-only */ }} todayStr={todayStr} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface MobileStatsProps {
  todos: Todo[];
  todayStr: string;
  today: Date;
}

export function MobileStats({ todos, todayStr, today }: MobileStatsProps) {
  const done = todos.filter((t) => t.done).length;
  const open = todos.filter((t) => !t.done).length;
  const overdue = todos.filter((t) => !t.done && !!t.due && t.due < todayStr).length;

  type Day = { iso: string; weekday: string; done: number };
  const days: Day[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = isoDay(d);
    days.push({ iso, weekday: KO_WEEKDAYS[d.getDay()], done: todos.filter((t) => t.done && t.due === iso).length });
  }
  const maxBar = Math.max(...days.map((d) => d.done), 4);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <StatBox num={done} label="완료" detail="누적" accent />
        <StatBox num={open} label="진행중" detail={`${overdue}개 지연`} danger={overdue > 0} />
      </div>

      <div className="stat-card">
        <div style={{ fontSize: 14, fontWeight: 700 }}>지난 7일</div>
        <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>완료한 할 일</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, marginTop: 12, alignItems: "end", height: 140 }}>
          {days.map((d) => (
            <div key={d.iso} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
              <div style={{ width: "100%", height: 110, display: "flex", alignItems: "end" }}>
                <div style={{
                  width: "100%", background: d.iso === todayStr ? "var(--color-accent)" : "var(--color-accent-soft)",
                  borderRadius: "4px 4px 0 0",
                  height: `${(d.done / maxBar) * 100}%`,
                  minHeight: d.done ? 3 : 0,
                  transition: "height 280ms",
                }} />
              </div>
              <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{d.weekday}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stat-card">
        <div style={{ fontSize: 14, fontWeight: 700 }}>카테고리</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
          {CATEGORIES.map((c) => {
            const cTotal = todos.filter((t) => t.category === c.id).length;
            const cDone = todos.filter((t) => t.category === c.id && t.done).length;
            const pct = cTotal ? (cDone / cTotal) * 100 : 0;
            return (
              <div key={c.id}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 99, background: c.color }} />
                    {c.label}
                  </span>
                  <span style={{ color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>{cDone}/{cTotal}</span>
                </div>
                <div style={{ height: 6, background: "var(--muted)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: c.color, transition: "width 280ms" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
