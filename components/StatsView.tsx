"use client";

import type { ReactNode } from "react";
import { CATEGORIES, isoDay, PRIORITY } from "@/lib/data";
import { formatDueLong, KO_WEEKDAYS } from "@/lib/helpers";
import type { Priority, Todo } from "@/lib/types";

interface StatsViewProps {
  todos: Todo[];
  headerRight: ReactNode;
  todayStr: string;
  today: Date;
}

export default function StatsView({ todos, headerRight, todayStr, today }: StatsViewProps) {
  const completedTotal = todos.filter((t) => t.done).length;
  const inProgress = todos.filter((t) => !t.done).length;
  const overdue = todos.filter((t) => !t.done && !!t.due && t.due < todayStr).length;
  const todayDone = todos.filter((t) => t.done && t.due === todayStr).length;
  const todayTotal = todos.filter((t) => t.due === todayStr).length;
  const todayRate = todayTotal ? Math.round((todayDone / todayTotal) * 100) : 0;

  type Day = { iso: string; weekday: string; date: number; done: number; added: number };
  const days: Day[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = isoDay(d);
    const done = todos.filter((t) => t.done && t.due === iso).length;
    const added = todos.filter((t) => t.createdAt === iso).length;
    days.push({ iso, weekday: KO_WEEKDAYS[d.getDay()], date: d.getDate(), done, added });
  }
  const maxBar = Math.max(...days.map((d) => Math.max(d.done, d.added)), 4);

  const byCat = CATEGORIES.map((c) => ({
    ...c,
    open: todos.filter((t) => t.category === c.id && !t.done).length,
    done: todos.filter((t) => t.category === c.id && t.done).length,
  }));
  const catTotal = Math.max(byCat.reduce((s, c) => s + c.open + c.done, 0), 1);

  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = isoDay(d);
    const has = todos.some((t) => t.done && t.due === iso);
    if (has) streak++;
    else break;
  }

  return (
    <main className="list-pane" data-screen-label="05 Stats" style={{ overflow: "auto" }}>
      <header className="view-header">
        <div style={{ flex: 1 }}>
          <div className="view-title">통계</div>
          <div className="view-subtitle" style={{ marginTop: 2 }}>{formatDueLong(todayStr)} 기준</div>
        </div>
        <div className="pill" style={{ background: "var(--color-success-soft)", color: "var(--color-success-soft-foreground)" }}>
          <span style={{ width: 6, height: 6, borderRadius: 99, background: "var(--color-success)" }} />
          {streak}일 연속 완료
        </div>
        {headerRight}
      </header>

      <div style={{ padding: 24, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <StatBox num={todayDone} label="오늘 완료" detail={`${todayTotal}개 중 ${todayDone}개`} accent />
        <StatBox num={`${todayRate}%`} label="오늘 진행률" detail="목표 달성에 한 걸음씩" />
        <StatBox num={inProgress} label="진행중" detail={`${overdue}개 지연됨`} danger={overdue > 0} />
        <StatBox num={completedTotal} label="완료 누적" detail="최근 30일 기준" />
      </div>

      <div style={{ padding: "0 24px 24px" }}>
        <div className="stat-card" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>지난 7일</div>
              <div style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4 }}>완료 / 추가</div>
            </div>
            <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--muted-foreground)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: "var(--color-accent)" }} /> 완료
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: "var(--color-accent-soft)" }} /> 추가
              </span>
            </div>
          </div>
          <div className="bar-chart">
            {days.map((d) => {
              const todayCol = d.iso === todayStr;
              return (
                <div key={d.iso} className="bar-col">
                  <div style={{ width: "100%", display: "flex", gap: 4, height: 180, alignItems: "end" }}>
                    <div style={{
                      flex: 1, background: "var(--color-accent-soft)",
                      height: `${(d.added / maxBar) * 100}%`,
                      borderRadius: "6px 6px 0 0",
                      minHeight: d.added ? 4 : 0,
                      transition: "height 280ms cubic-bezier(0.16,1,0.3,1)",
                    }} />
                    <div style={{
                      flex: 1, background: "var(--color-accent)",
                      height: `${(d.done / maxBar) * 100}%`,
                      borderRadius: "6px 6px 0 0",
                      minHeight: d.done ? 4 : 0,
                      transition: "height 280ms cubic-bezier(0.16,1,0.3,1)",
                    }} />
                  </div>
                  <div style={{
                    fontSize: 12, fontWeight: todayCol ? 700 : 500,
                    color: todayCol ? "var(--color-accent)" : "var(--muted-foreground)",
                  }}>
                    {d.weekday}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 24px 32px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="stat-card">
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>카테고리별</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>활성 + 완료</div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
            {byCat.map((c) => {
              return (
                <div key={c.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 99, background: c.color }} />
                      {c.label}
                    </span>
                    <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums" }}>
                      {c.open}개 진행 · {c.done}개 완료
                    </span>
                  </div>
                  <div style={{ height: 8, background: "var(--muted)", borderRadius: 99, overflow: "hidden", display: "flex" }}>
                    <div style={{ width: `${(c.open / catTotal) * 100}%`, background: c.color, transition: "width 280ms" }} />
                    <div style={{ width: `${(c.done / catTotal) * 100}%`, background: `${c.color}55`, transition: "width 280ms" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}>우선순위 분포</div>
          <div style={{ fontSize: 13, color: "var(--muted-foreground)" }}>진행중인 할 일 기준</div>
          <PriorityDonut todos={todos} />
        </div>
      </div>
    </main>
  );
}

interface StatBoxProps {
  num: number | string;
  label: string;
  detail: string;
  accent?: boolean;
  danger?: boolean;
}

export function StatBox({ num, label, detail, accent, danger }: StatBoxProps) {
  return (
    <div className="stat-card" style={{
      background: accent ? "var(--color-accent-soft)" : "var(--background)",
      borderColor: accent ? "transparent" : "var(--border)",
    }}>
      <div className="stat-num" style={{
        color: accent ? "var(--color-accent)" : (danger ? "var(--color-danger)" : "var(--foreground)"),
      }}>
        {num}
      </div>
      <div className="stat-label" style={{
        fontWeight: 600, color: accent ? "var(--color-accent-soft-foreground)" : undefined,
      }}>{label}</div>
      <div style={{ fontSize: 12, color: accent ? "var(--color-accent-soft-foreground)" : "var(--muted-foreground)", opacity: accent ? 0.8 : 1 }}>
        {detail}
      </div>
    </div>
  );
}

export function PriorityDonut({ todos }: { todos: Todo[] }) {
  const active = todos.filter((t) => !t.done);
  const counts: Record<Priority, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  active.forEach((t) => { counts[t.priority]++; });
  const total = active.length || 1;

  const R = 60;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const segments = ([1, 2, 3, 4] as Priority[]).map((p) => {
    const pct = counts[p] / total;
    const len = pct * C;
    const seg = { p, color: PRIORITY[p].color, label: PRIORITY[p].label, count: counts[p], offset, len };
    offset += len;
    return seg;
  });

  return (
    <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 24 }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={R} stroke="var(--muted)" strokeWidth="20" fill="none" />
        {segments.filter((s) => s.len > 0).map((s, i) => (
          <circle
            key={i}
            cx="80" cy="80" r={R}
            stroke={s.color}
            strokeWidth="20"
            fill="none"
            strokeDasharray={`${s.len} ${C - s.len}`}
            strokeDashoffset={-s.offset}
            transform="rotate(-90 80 80)"
            style={{ transition: "all 280ms" }}
          />
        ))}
        <text x="80" y="76" textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--foreground)">{active.length}</text>
        <text x="80" y="96" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">진행중</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        {segments.map((s) => (
          <div key={s.p} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
            <span style={{ flex: 1, fontWeight: 500 }}>P{s.p} · {s.label}</span>
            <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
