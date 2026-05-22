"use client";

import { useMemo } from "react";
import { CATEGORIES } from "@/lib/data";
import type { Todo, View } from "@/lib/types";
import { Icons } from "./Icons";

interface SidebarProps {
  view: View;
  onView: (v: View) => void;
  todos: Todo[];
  sidebarWidth: number;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  accent: string;
  todayStr: string;
}

export default function Sidebar({
  view, onView, todos, sidebarWidth, sidebarCollapsed, onToggleSidebar, accent, todayStr,
}: SidebarProps) {
  const collapsed = sidebarCollapsed;
  const width = collapsed ? 72 : sidebarWidth;

  const counts = useMemo(() => {
    const inbox = todos.filter((t) => !t.done && !t.due).length;
    const today = todos.filter((t) => !t.done && t.due === todayStr).length;
    const upcoming = todos.filter((t) => !t.done && !!t.due && t.due > todayStr).length;
    const overdue = todos.filter((t) => !t.done && !!t.due && t.due < todayStr).length;
    const completed = todos.filter((t) => t.done).length;
    const byCategory: Record<string, number> = {};
    CATEGORIES.forEach((c) => {
      byCategory[c.id] = todos.filter((t) => t.category === c.id && !t.done).length;
    });
    return { inbox, today, upcoming, overdue, completed, byCategory };
  }, [todos, todayStr]);

  const views: Array<{
    id: View;
    label: string;
    icon: (p: { size?: number; stroke?: number }) => React.ReactElement;
    count: number;
    danger?: boolean;
  }> = [
    { id: "today", label: "오늘", icon: Icons.Sun, count: counts.today },
    { id: "upcoming", label: "예정", icon: Icons.CalendarClock, count: counts.upcoming },
    { id: "overdue", label: "지연", icon: Icons.AlertCircle, count: counts.overdue, danger: true },
    { id: "completed", label: "완료", icon: Icons.CheckCircle, count: counts.completed },
    { id: "inbox", label: "받은편지함", icon: Icons.Inbox, count: counts.inbox },
  ];

  return (
    <aside className="sidebar desktop-only" style={{ width }}>
      <div className="brand-tile" style={{ padding: collapsed ? "16px 0" : "16px 20px", justifyContent: collapsed ? "center" : "flex-start" }}>
        <div className="brand-mark"><Icons.Logo size={18} /></div>
        {!collapsed && (
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.015em" }}>todo</span>
            <span style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 2 }}>김소라님의 작업공간</span>
          </div>
        )}
      </div>

      <div style={{ padding: collapsed ? "0 12px 12px" : "0 16px 12px" }}>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("openAddTodo"))}
          style={{
            width: "100%", height: 40,
            display: "flex", alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 10, padding: collapsed ? 0 : "0 12px",
            borderRadius: 10, border: "none", cursor: "pointer",
            background: "var(--color-accent)", color: "#fff",
            fontWeight: 600, fontSize: 14, letterSpacing: "-0.01em",
            transition: "background 120ms, transform 120ms",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-accent-hover)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-accent)")}
          title="새 할 일"
        >
          <Icons.Plus size={16} stroke={2.2} />
          {!collapsed && "새 할 일"}
        </button>
      </div>

      {!collapsed && (
        <div style={{ padding: "0 16px 16px" }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", top: "50%", left: 12, transform: "translateY(-50%)", color: "var(--muted-foreground)" }}>
              <Icons.Search size={16} />
            </span>
            <input
              className="tx-input"
              placeholder="검색"
              style={{ height: 36, paddingLeft: 36, borderRadius: 8, fontSize: 13, background: "var(--background)" }}
            />
            <span style={{
              position: "absolute", top: "50%", right: 10, transform: "translateY(-50%)",
              padding: "2px 6px", border: "1px solid var(--border)", borderRadius: 4,
              fontSize: 10, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)",
              background: "var(--subtle)",
            }}>⌘K</span>
          </div>
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto", padding: collapsed ? "0 12px" : "0 16px" }}>
        <div style={{ marginBottom: 18 }}>
          {!collapsed && <div className="sidebar-section-label">뷰</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {views.map((v) => {
              const active = view === v.id;
              const IconComp = v.icon;
              return (
                <button
                  key={v.id}
                  className={`nav-item ${active ? "is-active" : ""}`}
                  onClick={() => onView(v.id)}
                  style={collapsed ? { justifyContent: "center", padding: 0, width: 48, height: 40 } : {}}
                  title={collapsed ? v.label : undefined}
                >
                  <IconComp size={18} />
                  {!collapsed && (
                    <>
                      <span style={{ flex: 1 }}>{v.label}</span>
                      {v.count > 0 && (
                        <span
                          className="nav-badge"
                          style={v.danger && !active ? { background: "var(--color-danger-soft)", color: "var(--color-danger-soft-foreground)" } : undefined}
                        >
                          {v.count}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          {!collapsed && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px 6px" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                카테고리
              </span>
              <button className="icon-btn icon-btn--sm" style={{ width: 22, height: 22 }}>
                <Icons.Plus size={14} />
              </button>
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {CATEGORIES.map((c) => {
              const active = view === `cat:${c.id}`;
              return (
                <button
                  key={c.id}
                  className={`nav-item ${active ? "is-active" : ""}`}
                  onClick={() => onView(`cat:${c.id}`)}
                  style={collapsed ? { justifyContent: "center", padding: 0, width: 48, height: 40 } : {}}
                  title={collapsed ? c.label : undefined}
                >
                  <span className="cat-dot" style={{ background: c.color }} />
                  {!collapsed && (
                    <>
                      <span style={{ flex: 1 }}>{c.label}</span>
                      {counts.byCategory[c.id] > 0 && (
                        <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                          {counts.byCategory[c.id]}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {!collapsed && <div className="sidebar-section-label">작업공간</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {([
            { id: "calendar" as View, label: "캘린더", icon: Icons.Calendar },
            { id: "stats" as View, label: "통계", icon: Icons.ChartBar },
          ]).map((v) => {
            const active = view === v.id;
            const IconComp = v.icon;
            return (
              <button
                key={v.id}
                className={`nav-item ${active ? "is-active" : ""}`}
                onClick={() => onView(v.id)}
                style={collapsed ? { justifyContent: "center", padding: 0, width: 48, height: 40 } : {}}
                title={collapsed ? v.label : undefined}
              >
                <IconComp size={18} />
                {!collapsed && <span style={{ flex: 1 }}>{v.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding: collapsed ? 12 : 16, borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: collapsed ? "center" : "flex-start" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 99,
            background: accent, color: "#fff",
            display: "grid", placeItems: "center",
            fontWeight: 700, fontSize: 13, letterSpacing: "-0.02em",
            flexShrink: 0,
          }}>소</div>
          {!collapsed && (
            <>
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2, flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>김소라</span>
                <span style={{ fontSize: 11, color: "var(--muted-foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  sora@demodev.kr
                </span>
              </div>
              <button className="icon-btn icon-btn--sm" onClick={onToggleSidebar} title="사이드바 접기">
                <Icons.PanelLeft size={16} />
              </button>
            </>
          )}
        </div>
        {collapsed && (
          <button
            className="icon-btn icon-btn--sm"
            onClick={onToggleSidebar}
            style={{ width: "100%", marginTop: 8 }}
            title="사이드바 펼치기"
          >
            <Icons.PanelLeft size={16} />
          </button>
        )}
      </div>
    </aside>
  );
}
