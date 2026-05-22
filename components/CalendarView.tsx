"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CATEGORIES } from "@/lib/data";
import { attachDayImage, listMonthImages, removeDayImage, validateImageFile } from "@/lib/dayImages";
import { formatDueRelative, KO_MONTHS, KO_WEEKDAYS, parseDate } from "@/lib/helpers";
import type { DayImageWithUrl, Todo } from "@/lib/types";
import { Icons } from "./Icons";
import { TodoRow } from "./TodoList";

interface CalendarViewProps {
  todos: Todo[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  headerRight: ReactNode;
  todayStr: string;
  today: Date;
}

function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function CalendarView({ todos, onSelect, selectedId, headerRight, todayStr, today }: CalendarViewProps) {
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(todayStr);

  const [images, setImages] = useState<Record<string, DayImageWithUrl>>({});
  const [attachError, setAttachError] = useState<string | null>(null);
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingDateRef = useRef<string | null>(null);

  // 캘린더 진입·월 이동 시 저장된 이미지를 로드 (익명 세션도 함께 보장).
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
      setImages((m) => {
        const next = { ...m };
        delete next[iso];
        return next;
      });
    } catch (err) {
      setAttachError(err instanceof Error ? err.message : "이미지 삭제에 실패했어요.");
    } finally {
      setBusyDate(null);
    }
  }

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const startDay = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();

  type Cell = { date: Date; otherMonth: boolean };
  const cells: Cell[] = [];
  for (let i = 0; i < startDay; i++) {
    const d = new Date(monthStart);
    d.setDate(d.getDate() - (startDay - i));
    cells.push({ date: d, otherMonth: true });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    cells.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), i), otherMonth: false });
  }
  while (cells.length % 7 !== 0 || cells.length < 35) {
    const last = cells[cells.length - 1].date;
    const d = new Date(last);
    d.setDate(d.getDate() + 1);
    cells.push({ date: d, otherMonth: d.getMonth() !== cursor.getMonth() });
  }

  const byDate: Record<string, Todo[]> = {};
  todos.forEach((t) => {
    if (!t.due) return;
    if (!byDate[t.due]) byDate[t.due] = [];
    byDate[t.due].push(t);
  });

  const todaysList = (byDate[selectedDay] || []).sort((a, b) => a.priority - b.priority);
  const monthLabel = `${cursor.getFullYear()}년 ${KO_MONTHS[cursor.getMonth()]}`;
  const selectedDate = parseDate(selectedDay);

  return (
    <main className="list-pane" data-screen-label="03 Calendar">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: "none" }}
        onChange={onFileChosen}
      />

      <header className="view-header">
        <div style={{ flex: 1 }}>
          <div className="view-title">{monthLabel}</div>
          <div className="view-subtitle" style={{ marginTop: 2 }}>
            {Object.keys(byDate).filter((d) => d.startsWith(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`)).length}일에 할 일이 예정되어 있어요
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button className="icon-btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
            <Icons.ChevronLeft size={18} />
          </button>
          <button
            className="pill-button"
            onClick={() => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDay(todayStr); }}
          >
            오늘
          </button>
          <button className="icon-btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
            <Icons.ChevronRight size={18} />
          </button>
          {headerRight}
        </div>
      </header>

      <div className="calendar-grid-wrap" style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 320px", gap: 0, minHeight: 0 }}>
        <div style={{ padding: 20, overflowY: "auto" }}>
          {attachError && (
            <div className="cal-image-error" role="alert">
              <Icons.AlertCircle size={14} />
              <span style={{ flex: 1 }}>{attachError}</span>
              <button className="cal-image-error-close" onClick={() => setAttachError(null)} aria-label="닫기">
                <Icons.Close size={13} />
              </button>
            </div>
          )}
          <div className="cal-grid">
            {KO_WEEKDAYS.map((w, i) => (
              <div key={w} className={`cal-weekday ${i === 0 ? "is-sun" : ""} ${i === 6 ? "is-sat" : ""}`}>
                {w}
              </div>
            ))}
            {cells.map((c, i) => {
              const iso = isoOf(c.date);
              const items = byDate[iso] || [];
              const isToday = iso === todayStr;
              const isSelected = iso === selectedDay;
              const img = images[iso];
              const hasImage = !!img;
              const dateColor =
                hasImage ? "#fff" :
                c.date.getDay() === 0 && !isToday ? "var(--color-danger)" :
                c.date.getDay() === 6 && !isToday ? "var(--color-accent)" : undefined;
              return (
                <div
                  key={i}
                  className={`cal-cell ${c.otherMonth ? "is-other-month" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${hasImage ? "has-image" : ""}`}
                  onClick={() => setSelectedDay(iso)}
                >
                  {hasImage && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element -- 서명 URL, object-fit cover로 충분 */}
                      <img src={img.url} alt="" className="cal-cell-img" />
                      <div className="cal-cell-scrim" />
                    </>
                  )}
                  <div className="cal-cell-body">
                    <div className="cal-date-num" style={{ color: dateColor }}>
                      {c.date.getDate()}
                    </div>
                    {items.slice(0, 3).map((t) => {
                      const cat = CATEGORIES.find((cc) => cc.id === t.category);
                      return (
                        <div key={t.id} className="cal-pill" style={{
                          background: cat ? `${cat.color}1a` : "var(--muted)",
                          color: cat ? cat.color : "var(--foreground)",
                          textDecoration: t.done ? "line-through" : "none",
                          opacity: t.done ? 0.6 : 1,
                        }}>
                          <span className="dot" style={{ background: cat?.color || "var(--muted-foreground)" }} />
                          {t.title}
                        </div>
                      );
                    })}
                    {items.length > 3 && (
                      <div style={{ fontSize: 11, color: hasImage ? "rgba(255,255,255,0.85)" : "var(--muted-foreground)", padding: "0 6px" }}>
                        +{items.length - 3}
                      </div>
                    )}
                  </div>

                  {!c.otherMonth && (
                    <div className="cal-cell-actions">
                      <button
                        className="cal-cell-action"
                        title={hasImage ? "이미지 교체" : "이미지 첨부"}
                        onClick={(e) => { e.stopPropagation(); startAttach(iso); }}
                      >
                        <Icons.Image size={14} />
                      </button>
                      {hasImage && (
                        <button
                          className="cal-cell-action"
                          title="이미지 삭제"
                          onClick={(e) => { e.stopPropagation(); handleRemove(iso); }}
                        >
                          <Icons.Trash size={14} />
                        </button>
                      )}
                    </div>
                  )}

                  {busyDate === iso && <div className="cal-cell-busy">처리 중…</div>}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="calendar-side" style={{ borderLeft: "1px solid var(--border)", padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>
              {selectedDay === todayStr ? "오늘" : formatDueRelative(selectedDay, todayStr)}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, letterSpacing: "-0.01em" }}>
              {selectedDate ? `${selectedDate.getMonth() + 1}월 ${selectedDate.getDate()}일 (${KO_WEEKDAYS[selectedDate.getDay()]})` : ""}
            </div>
            <div style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4 }}>
              할 일 {todaysList.length}개
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {todaysList.length === 0 ? (
              <div style={{
                padding: "24px 16px", borderRadius: 12, background: "var(--subtle)",
                border: "1px dashed var(--border)", textAlign: "center",
                fontSize: 13, color: "var(--muted-foreground)",
              }}>
                이 날엔 예정된 일이 없어요
              </div>
            ) : (
              todaysList.map((t) => (
                <TodoRow
                  key={t.id}
                  todo={t}
                  selected={t.id === selectedId}
                  onSelect={() => onSelect(t.id)}
                  onToggle={() => { /* read-only in calendar */ }}
                  todayStr={todayStr}
                />
              ))
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
