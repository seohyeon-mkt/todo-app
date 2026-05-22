"use client";

import { useEffect, useMemo, useState } from "react";
import { isoDay, seedTodos } from "@/lib/data";
import { getViewTodos } from "@/lib/helpers";
import {
  loadAuthed,
  loadTodos,
  loadTweaks,
  saveAuthed,
  saveTodos,
  saveTweaks,
} from "@/lib/storage";
import type { Todo, View } from "@/lib/types";

import AddModal from "./AddModal";
import CalendarView from "./CalendarView";
import { Icons } from "./Icons";
import Login from "./Login";
import MobileApp from "./MobileApp";
import Sidebar from "./Sidebar";
import StatsView from "./StatsView";
import TodoDetail from "./TodoDetail";
import TodoList from "./TodoList";

const ACCENT = "#1571F3";

export default function TodoApp() {
  const [hydrated, setHydrated] = useState(false);

  const [authed, setAuthed] = useState(false);
  const [view, setView] = useState<View>("today");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [dark, setDark] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(264);

  const [isTablet, setIsTablet] = useState(false);
  const [tabletDetailOpen, setTabletDetailOpen] = useState(false);

  const today = useMemo(() => new Date(), [hydrated]);
  const todayStr = useMemo(() => isoDay(today), [today]);

  // Hydrate on mount
  useEffect(() => {
    const stored = loadTodos();
    if (stored && stored.length > 0) {
      setTodos(stored);
    } else {
      const seeded = seedTodos(new Date());
      setTodos(seeded);
      saveTodos(seeded);
    }

    const tweaks = loadTweaks();
    setDark(tweaks.dark);
    setSidebarCollapsed(tweaks.sidebarCollapsed);
    setSidebarWidth(tweaks.sidebarWidth);

    setAuthed(loadAuthed());

    // Set initial selection to first today todo
    const initial = (stored && stored.length > 0 ? stored : seedTodos(new Date()));
    const todays = getViewTodos("today", initial, isoDay(new Date()));
    if (todays.length > 0) setSelectedId(todays[0].id);

    setHydrated(true);
  }, []);

  // Apply dark mode to documentElement
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark, hydrated]);

  // Persist todos
  useEffect(() => {
    if (!hydrated) return;
    saveTodos(todos);
  }, [todos, hydrated]);

  // Persist settings
  useEffect(() => {
    if (!hydrated) return;
    saveTweaks({ dark, sidebarCollapsed, sidebarWidth });
  }, [dark, sidebarCollapsed, sidebarWidth, hydrated]);

  // Persist auth
  useEffect(() => {
    if (!hydrated) return;
    saveAuthed(authed);
  }, [authed, hydrated]);

  // Custom event for "+ 새 할 일" from sidebar
  useEffect(() => {
    const handler = () => setShowAdd(true);
    window.addEventListener("openAddTodo", handler);
    return () => window.removeEventListener("openAddTodo", handler);
  }, []);

  // Viewport listener
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setIsTablet(w > 880 && w <= 1180);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Clear selectedId when switching views if not in filtered list
  useEffect(() => {
    if (!hydrated) return;
    if (view === "calendar" || view === "stats") return;
    const list = getViewTodos(view, todos, todayStr);
    if (!list.find((t) => t.id === selectedId)) {
      setSelectedId(list[0]?.id ?? null);
    }
  }, [view, hydrated]);

  if (!hydrated) return null;

  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />;
  }

  const toggle = (id: string) =>
    setTodos((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const updateTodo = (next: Todo) =>
    setTodos((ts) => ts.map((t) => (t.id === next.id ? next : t)));

  const addTodo = (t: Todo) => {
    setTodos((ts) => [t, ...ts]);
    setSelectedId(t.id);
  };

  const deleteTodo = (id: string) => {
    setTodos((ts) => ts.filter((t) => t.id !== id));
    setSelectedId(null);
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
    if (isTablet && id) setTabletDetailOpen(true);
  };

  const selected = todos.find((t) => t.id === selectedId);
  const detailOverlay = isTablet && tabletDetailOpen && !!selected;

  const headerActions = (
    <>
      <button
        className="icon-btn"
        onClick={() => setDark(!dark)}
        title={dark ? "라이트 모드" : "다크 모드"}
      >
        {dark ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
      </button>
      <button className="icon-btn" style={{ position: "relative" }} title="알림">
        <Icons.Bell size={18} />
        <span style={{
          position: "absolute", top: 8, right: 8, width: 7, height: 7,
          borderRadius: 99, background: "var(--color-danger)", border: "2px solid var(--background)",
        }} />
      </button>
    </>
  );

  return (
    <>
      <div className="app-shell">
        <Sidebar
          view={view}
          onView={setView}
          todos={todos}
          sidebarWidth={sidebarWidth}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          accent={ACCENT}
          todayStr={todayStr}
        />

        {view === "calendar" ? (
          <CalendarView
            todos={todos}
            onSelect={handleSelect}
            selectedId={selectedId}
            headerRight={headerActions}
            todayStr={todayStr}
            today={today}
          />
        ) : view === "stats" ? (
          <StatsView todos={todos} headerRight={headerActions} todayStr={todayStr} today={today} />
        ) : (
          <>
            <TodoList
              todos={todos}
              view={view}
              selectedId={selectedId}
              onSelect={handleSelect}
              onToggle={toggle}
              onAdd={() => setShowAdd(true)}
              headerRight={headerActions}
              todayStr={todayStr}
            />
            {detailOverlay && (
              <div className="detail-overlay-backdrop" onClick={() => setTabletDetailOpen(false)} />
            )}
            <TodoDetail
              todo={selected}
              onChange={updateTodo}
              onClose={() => { setSelectedId(null); setTabletDetailOpen(false); }}
              onDelete={() => selected && deleteTodo(selected.id)}
              overlay={detailOverlay}
              todayStr={todayStr}
            />
          </>
        )}
      </div>

      <MobileApp
        todos={todos}
        setTodos={setTodos}
        view={view}
        setView={setView}
        selectedId={selectedId}
        setSelectedId={setSelectedId}
        onAdd={() => setShowAdd(true)}
        onLogout={() => setAuthed(false)}
        dark={dark}
        setDark={setDark}
        todayStr={todayStr}
        today={today}
      />

      <AddModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={addTodo}
        todayStr={todayStr}
      />
    </>
  );
}
