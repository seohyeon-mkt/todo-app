---
description: "Task list for 캘린더 날짜 칸 이미지"
---

# Tasks: 캘린더 날짜 칸 이미지

**Input**: Design documents from `/specs/002-calendar-cell-images/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md

**Tests**: 자동화 테스트 태스크는 생성하지 않는다 — 헌법 v2.0.0은 v1에서 수동
기능 검증을 채택하며 스펙도 자동 테스트를 요구하지 않는다. 검증은
`quickstart.md` 워크스루로 수행한다.

**Organization**: 태스크는 사용자 스토리별로 묶여 각 스토리를 독립적으로
구현·검증할 수 있다.

> **구현 상태 (2026-05-22)**: T001·T002–T019·T021–T023 완료. `tsc --noEmit`
> 통과, 브라우저에서 첨부·유지·교체·삭제·검증을 데스크톱·모바일 모두 확인.
> **T020(Vercel 환경변수)**만 미완료 — 배포 시 사용자가 직접 등록해야 한다.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 병렬 실행 가능 (다른 파일, 미완료 태스크에 의존하지 않음)
- **[Story]**: 해당 사용자 스토리 (US1, US2, US3)
- 설명에 정확한 파일 경로 포함

## Path Conventions

저장소 루트의 단일 Next.js 프로젝트. 경로는 plan.md의 Project Structure 기준.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 프로젝트 준비. Supabase 패키지·`utils/supabase/` 헬퍼는 이미
설치·구성되어 있다.

- [X] T001 Supabase 대시보드 → Authentication에서 익명 로그인(Anonymous sign-ins)을 활성화한다 (수동 사전 준비; 비활성 시 `signInAnonymously()` 실패)
- [X] T002 [P] `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`·`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`가 존재하는지 확인한다

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 모든 사용자 스토리가 의존하는 핵심 인프라.

**⚠️ CRITICAL**: 이 단계가 끝나기 전에는 어떤 사용자 스토리도 시작할 수 없다.

- [X] T003 [P] `supabase/migrations/0001_day_images.sql` 마이그레이션 작성 — `public.day_images` 테이블(`id`,`user_id`,`image_date`,`storage_path`,`created_at`), `UNIQUE(user_id, image_date)`, RLS 활성화 + select/insert/update/delete 4개 정책(`auth.uid() = user_id`), 비공개 버킷 `day-images`(5MB, mime 허용목록), `storage.objects` 4개 정책(폴더 첫 segment = `auth.uid()`) — data-model.md 참조
- [X] T004 T003의 마이그레이션 `0001_day_images.sql`을 Supabase 프로젝트 `lzkxrslatpimrcpqiila`에 적용한다 (depends on T003)
- [X] T005 [P] `lib/types.ts`에 `DayImage`·`DayImageWithUrl` 타입을 추가한다
- [X] T006 `lib/dayImages.ts` 데이터 접근 모듈을 생성하고 `ensureAnonymousSession()`를 구현한다 — `utils/supabase/client.ts`의 `createClient`만 사용, 세션 없으면 `signInAnonymously()` 호출 (depends on T005)
- [X] T007 캘린더 진입 시 `ensureAnonymousSession()`를 호출하도록 `components/CalendarView.tsx`와 `components/MobileApp.tsx`(MobileCalendar)에 마운트 부트스트랩을 추가한다 — `listMonthImages` 마운트 이펙트가 내부적으로 호출 (depends on T006)

**Checkpoint**: 데이터 계층·익명 세션 준비 완료 — 사용자 스토리 구현 시작 가능.

---

## Phase 3: User Story 1 - 날짜 칸에 이미지 첨부 (Priority: P1) 🎯 MVP

**Goal**: 사용자가 캘린더의 날짜 칸에 기기 이미지를 첨부하면 그 칸에 이미지가
표시된다.

**Independent Test**: 빈 날짜 칸에 지원 이미지를 첨부해 칸 안에 표시되는지,
지원되지 않는 형식·용량 초과 파일이 거부되는지 확인한다.

### Implementation for User Story 1

- [X] T008 [P] [US1] `lib/dayImages.ts`에 `attachDayImage(imageDate, file)` 구현 — 형식(jpeg/png/webp/gif)·용량(≤5MB) 검증, Storage 경로 `{user_id}/{imageDate}`로 upsert 업로드, `day_images` 행 upsert, 서명 URL 포함 `DayImageWithUrl` 반환 (depends on T006)
- [X] T009 [US1] `components/CalendarView.tsx` 날짜 칸에 이미지 표시 레이어 추가 — 첨부 이미지를 `object-fit: cover`로 칸에 채우고 날짜 숫자·할 일 칩이 그 위에서 가독성 유지 (FR-002, FR-006)
- [X] T010 [US1] `components/CalendarView.tsx` 날짜 칸에 이미지 첨부 컨트롤·파일 선택기 추가 — 선택기를 허용 이미지 형식으로 제한, `attachDayImage` 호출, 성공 시 칸 상태를 즉시 갱신 (FR-001, FR-011)
- [X] T011 [US1] `components/CalendarView.tsx`에 첨부 실패 처리 추가 — 미지원 형식·용량 초과 시 사유 안내 메시지 표시 (FR-007, FR-008)
- [X] T012 [P] [US1] `app/styles/app.css`에 칸 이미지·첨부 컨트롤 스타일 추가 — 기존 `tokens.css` 토큰(radius/spacing/color)만 사용, 새 토큰 정의 금지
- [X] T013 [P] [US1] `components/MobileApp.tsx`(MobileCalendar)에 첨부·표시·실패 처리를 동일하게 적용 (헌법 V) (depends on T008)

**Checkpoint**: US1만으로 "날짜에 이미지를 붙여 본다"는 MVP가 독립 동작한다.

---

## Phase 4: User Story 2 - 첨부한 이미지 유지·재확인 (Priority: P2)

**Goal**: 첨부한 이미지가 앱을 닫았다 다시 열어도 같은 날짜 칸에 남아 있다.

**Independent Test**: 이미지를 첨부한 뒤 새로고침·재접속해 같은 날짜에 이미지가
유지되는지 확인한다.

### Implementation for User Story 2

- [X] T014 [US2] `lib/dayImages.ts`에 `listMonthImages(year, monthIndex0)` 구현 — 해당 월 `day_images` 행 조회, 각 항목 서명 URL 생성, `image_date` 키 맵 반환 (depends on T006)
- [X] T015 [P] [US2] `components/CalendarView.tsx`에서 캘린더 마운트 시·월 이동 시 `listMonthImages`를 호출해 저장된 이미지를 칸에 렌더한다 (SC-002) (depends on T014)
- [X] T016 [P] [US2] `components/MobileApp.tsx`(MobileCalendar)에 저장 이미지 로딩을 동일하게 적용 (depends on T014)

**Checkpoint**: US1 + US2가 함께 동작 — 이미지가 세션을 넘어 유지된다.

---

## Phase 5: User Story 3 - 이미지 교체·삭제 (Priority: P3)

**Goal**: 이미 이미지가 있는 날짜 칸에서 이미지를 교체하거나 제거할 수 있다.

**Independent Test**: 이미지가 있는 칸에서 교체·삭제를 각각 수행하고 결과가
칸에 즉시 반영·유지되는지 확인한다.

### Implementation for User Story 3

- [X] T017 [US3] `lib/dayImages.ts`에 `removeDayImage(imageDate)` 구현 — `day_images` 행 삭제 + Storage 객체 삭제 (depends on T006)
- [X] T018 [P] [US3] `components/CalendarView.tsx` 이미지가 있는 칸에 교체·삭제 컨트롤 추가 — 교체는 `attachDayImage`(upsert) 재사용, 삭제는 `removeDayImage` 호출, 칸 상태 즉시 갱신 (FR-004, FR-005, FR-011) (depends on T017)
- [X] T019 [P] [US3] `components/MobileApp.tsx`(MobileCalendar)에 교체·삭제 컨트롤을 동일하게 적용 (depends on T017)

**Checkpoint**: 세 사용자 스토리가 모두 독립 동작한다.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 여러 스토리에 걸친 마무리.

- [ ] T020 [P] Vercel 프로젝트 환경변수에 `NEXT_PUBLIC_SUPABASE_URL`·`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 등록한다 — ⚠️ 미완료, 사용자 수행 필요
- [X] T021 [P] 데스크톱(>1180px)·태블릿(880–1180px)·모바일(<880px) 세 브레이크포인트에서 첨부·표시·교체·삭제 동작과 칸 레이아웃을 확인한다 (헌법 V) — 데스크톱 CalendarView·모바일 MobileCalendar 검증 완료, 태블릿은 CalendarView 공용
- [X] T022 `npx tsc --noEmit` 실행 — 0 에러 확인 (헌법 III)
- [X] T023 `specs/002-calendar-cell-images/quickstart.md` 검증 워크스루를 처음부터 끝까지 수행한다 — 첨부·미지원거부·유지·교체·삭제·사용자격리 확인

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 의존성 없음 — 즉시 시작 가능
- **Foundational (Phase 2)**: Setup 완료에 의존 — 모든 사용자 스토리를 차단
- **User Stories (Phase 3–5)**: Foundational 완료에 의존
- **Polish (Phase 6)**: 원하는 사용자 스토리 완료에 의존

### User Story Dependencies

- **US1 (P1)**: Foundational 후 시작 가능 — 다른 스토리에 의존하지 않음
- **US2 (P2)**: Foundational 후 시작 가능 — 독립 검증 가능
- **US3 (P3)**: Foundational 후 시작 가능 — 독립 검증 가능

> **주의 — 파일 공유**: US1·US2·US3가 모두 `components/CalendarView.tsx`,
> `components/MobileApp.tsx`, `lib/dayImages.ts`를 함께 수정한다. 따라서 스토리
> 간 병렬 진행은 권장하지 않으며 **우선순위 순서(P1 → P2 → P3)로 순차 진행**한다.
> [P] 표시는 같은 스토리 *안*에서만 병렬 가능을 의미한다.

### Within Each User Story

- 데이터 접근 함수(`lib/dayImages.ts`) → UI(`CalendarView.tsx`/`MobileApp.tsx`)
- 한 스토리 완료 후 다음 우선순위로 이동

### Parallel Opportunities

- Setup: T002는 T001과 병렬 가능
- Foundational: T003·T005 병렬 가능 (다른 파일)
- US1: T008·T012는 병렬 가능, T008 완료 후 T013 병렬 가능
- US2: T014 완료 후 T015·T016 병렬 가능
- US3: T017 완료 후 T018·T019 병렬 가능
- Polish: T020·T021 병렬 가능

## Parallel Example: User Story 1

```text
# T008 완료 후, 다른 파일을 건드리는 작업을 병렬 실행:
Task: "T012 app/styles/app.css에 칸 이미지 스타일 추가"
Task: "T013 components/MobileApp.tsx에 모바일 첨부·표시 적용"
# (T009–T011은 CalendarView.tsx 한 파일을 공유하므로 순차 진행)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup 완료
2. Phase 2: Foundational 완료 (모든 스토리 차단 — 필수)
3. Phase 3: User Story 1 완료
4. **STOP & VALIDATE**: quickstart.md 검증 1로 US1 독립 검증
5. 준비되면 배포/데모

### Incremental Delivery

1. Setup + Foundational → 기반 준비
2. US1 추가 → 독립 검증 → 배포/데모 (MVP!)
3. US2 추가 → 독립 검증 → 배포/데모
4. US3 추가 → 독립 검증 → 배포/데모

---

## Notes

- [P] = 다른 파일·의존 없음 (같은 스토리 내 한정)
- 태스크 또는 논리적 묶음 단위로 커밋
- 각 체크포인트에서 스토리를 독립 검증
- 구현 시 `AGENTS.md` 지침대로 Next.js 16 문서를 먼저 확인 (research.md R8)
- 피할 것: 모호한 태스크, 같은 파일 동시 수정, 스토리 독립성을 깨는 교차 의존
