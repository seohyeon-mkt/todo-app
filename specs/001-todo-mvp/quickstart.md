# Quickstart — Manual Verification

End-to-end functional walkthrough tied to the spec's user stories. Run after
`/speckit-implement` finishes (and again after any non-trivial change).

## Environment

```bash
cd ~/Desktop/todo-app
npm install         # only the first time
npm run dev
```

Open `http://localhost:3000` in Chrome.

## Pre-flight Type Check

```bash
npx tsc --noEmit
```

Must report **0 errors** before manual testing begins.

## Walkthrough

For each user story below, the steps map to the spec's acceptance scenarios. A
passing run is one where every "expected" line matches reality.

### US1 — Today view + completion (P1)

1. **Open** `http://localhost:3000` in a fresh incognito window. **Expected**:
   Login screen renders with NAVER button + hero.
2. **Click** "NAVER로 시작하기". **Expected**: Main 3-pane layout renders;
   `localStorage["todo-app:authed"] === "true"`.
3. **Inspect** the "오늘" view (default). **Expected**: At least one seeded todo
   whose `due` equals today.
4. **Click** the first todo's checkbox. **Expected**: Row visually marks done and
   disappears from "오늘" (or shows strikethrough).
5. **Switch** to "완료" view. **Expected**: The same item is at the top of the list.
6. **Refresh** the page. **Expected**: Completion state is preserved.

### US2 — Add todo (P1)

1. **Click** the sidebar's `+` button. **Expected**: AddModal opens centered with
   title input focused.
2. **Type** "회의 자료 검토", **select** quick-due "내일", **select** priority
   P2, **category** 업무, **add** 1 subtask "어젠다 정리", **press Enter**.
   **Expected**: Modal closes; new todo prepends to current view; if the current
   view is "오늘" and due=내일, the item appears in "예정" tomorrow group.
3. **Switch** to "예정" view. **Expected**: New item is grouped under tomorrow's
   date.
4. **Refresh**. **Expected**: New item persists.

### US3 — View filters (P1)

For each entry — `오늘`, `예정`, `지연`, `완료`, `받은편지함`, `업무`/`개인`/
`학습`/`운동`/`취미` (cat:*):

1. **Click** the sidebar item. **Expected**: Pane title matches the view, list
   shows only matching todos, and the count next to the item equals the count
   in the list. Filter rules in `data-model.md` apply.

### US4 — Detail edit (P2)

1. **Select** any todo. **Expected**: Right pane (or tablet overlay) shows the
   detail.
2. **Click** the title, edit to "리뷰 안건 정리", **click outside**. **Expected**:
   List row updates instantly with the new title.
3. **Check** a subtask. **Expected**: Progress bar fills proportionally.
4. **Refresh**. **Expected**: All edits persist.
5. **Click** the trash icon. **Expected**: Todo disappears from list; selection
   clears.

### US5 — Calendar (P2)

1. **Click** "캘린더" in sidebar. **Expected**: Month grid renders this month
   (KO labels), 6×7 cells, today highlighted.
2. **Find** a date with multiple todos. **Expected**: Up to 3 pills with category
   colors; "+N more" beyond 3.
3. **Click** the date. **Expected**: Right pane lists that day's todos by
   priority. Clicking an item opens detail.

### US6 — Stats (P3)

1. **Click** "통계" in sidebar. **Expected**: 4 stat cards (총 할 일, 오늘 완료,
   연속 완료 일, 완료율) with current numbers consistent with the data.
2. **Verify** the 7-day stacked bar chart, category distribution bars, and
   priority donut all render.

### US7 — Dark mode (P2)

1. **Click** the moon icon in header. **Expected**: Theme flips to dark within
   ~100ms; `<html>` has `class="dark"` and `data-theme="dark"`.
2. **Refresh**. **Expected**: Dark mode persists.
3. **Click** the sun icon (now visible). **Expected**: Back to light.

### US8 — Mock NAVER login (P2)

1. **Open** DevTools → Application → Local Storage → delete `todo-app:authed`,
   refresh. **Expected**: Login screen returns.
2. **Click** NAVER button. **Expected**: Main loads; flag re-saved.
3. **Open** the mobile menu (if width <880px) → logout. **Expected**: Returns to
   login.

### US9 — Responsive (P1)

Use DevTools "Responsive" mode.

1. **Width 1400px**. **Expected**: Sidebar (264px) | List (flex:1) | Detail (400px)
   3-pane.
2. **Width 1000px**. **Expected**: Sidebar | List. Selecting a todo slides in a
   detail overlay with backdrop. Click backdrop to dismiss.
3. **Width 600px**. **Expected**: Single column, hidden sidebar/detail, bottom
   5-tab bar (오늘 / 예정 / 캘린더 / 통계 / 받은편지함), FAB (+) in bottom-right.
   Tap a todo → bottom sheet detail.

### Edge cases

- **Empty all**: Delete every todo. **Expected**: Each view shows a graceful empty
  state, no crashes.
- **localStorage wipe**: clear all keys, refresh. **Expected**: Login + fresh seed
  data with "today" anchored to *current* date.
- **Long titles**: Add a todo with a 200-character title. **Expected**: List row
  truncates; detail wraps. No horizontal scroll on the list pane.

## Success Criteria gate

All `SC-001`–`SC-006` from spec.md must be observed to be true during this run.
Document any failures in `tasks.md` follow-up section.
