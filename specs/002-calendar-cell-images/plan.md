# Implementation Plan: 캘린더 날짜 칸 이미지

**Branch**: `002-calendar-cell-images` | **Date**: 2026-05-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-calendar-cell-images/spec.md`

## Summary

캘린더 뷰의 각 날짜 칸에 사용자가 이미지를 첨부·교체·삭제할 수 있게 한다.
이미지 파일은 Supabase Storage의 비공개 버킷에 저장하고, 날짜-이미지 연결
메타데이터는 Postgres `day_images` 테이블에 둔다. 사용자 구분은 Supabase
익명 인증으로 처리하여 RLS(`auth.uid()`)가 동작하게 한다. 배포 대상은 Vercel.

## Technical Context

**Language/Version**: TypeScript 5.x, Next.js 16.2.6 (App Router, Turbopack), React 19.2.

**Primary Dependencies**: `@supabase/supabase-js`, `@supabase/ssr` (설치 완료).
기존 `utils/supabase/{client,server,middleware}.ts` 헬퍼 사용.

**Storage**:
- Supabase Postgres — `day_images` 테이블 (날짜·소유자·storage 경로 메타데이터).
- Supabase Storage — 비공개 버킷 `day-images` (이미지 바이너리).
- 프로젝트 ref: `lzkxrslatpimrcpqiila`.

**Auth**: Supabase 익명 인증. 세션 없으면 앱 로드 시 `signInAnonymously()` 호출.

**Testing**: `quickstart.md`의 수동 기능 검증 + `npx tsc --noEmit` (헌법 원칙 III).

**Target Platform**: 최신 에버그린 브라우저. Vercel 배포.

**Project Type**: 단일 Next.js 웹앱 (별도 백엔드 없음 — Supabase가 데이터 계층).

**Performance Goals**: 날짜 선택→이미지 표시까지 15초 이내 (SC-001). 첨부·교체·
삭제는 새로고침 없이 캘린더에 즉시 반영 (FR-011).

**Constraints**: 이미지 형식 jpeg/png/webp/gif로 제한, 파일 용량 상한 5MB.
비공개 버킷 + 렌더 시점 서명 URL. 한 사용자·한 날짜당 이미지 1개 (DB 유니크 제약).

**Scale/Scope**: 익명 사용자 1인 기준. 월간 그리드에 최대 ~31개 이미지 표시.
캘린더 뷰(데스크톱·태블릿·모바일)만 대상.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Design Fidelity | PASS | 프로토타입에 없는 신규 UI라 매칭 대상이 없음. 신규 요소는 `tokens.css`의 기존 radius·spacing·color·motion 토큰만 사용하며 새 토큰을 정의하지 않는다(근거 본 plan에 기록). |
| II. Simplicity First | PASS | 칸당 이미지 1개, CSS `object-fit: cover`로 표시, 자르기·편집·다중 이미지 없음. 데이터 접근은 `lib/dayImages.ts` 단일 모듈. |
| III. Type Safety at Boundaries | PASS | `lib/types.ts`에 `DayImage` 추가, 데이터 접근 함수 전부 타입 지정. `tsc --noEmit` 0 에러가 완료 조건. |
| IV. Supabase-Backed Persistence | PASS | Supabase Storage + `day_images` 테이블, 접근은 `utils/supabase/` 헬퍼 경유, 모든 테이블·버킷에 RLS 적용, 스키마는 마이그레이션으로 반영. |
| V. Responsive by Construction | PASS | 데스크톱 `CalendarView`와 모바일 `MobileApp`의 캘린더 양쪽에 첨부·표시를 구현. 세 브레이크포인트 모두 검증. |

**Result**: 모든 게이트 통과. Phase 0 진행.

## Project Structure

### Documentation (this feature)

```text
specs/002-calendar-cell-images/
├── plan.md              # This file
├── research.md          # Phase 0 — 기술 결정
├── data-model.md        # Phase 1 — DayImage 엔티티·스키마·데이터 계층 계약
├── quickstart.md        # Phase 1 — 수동 검증 워크스루
├── checklists/
│   └── requirements.md  # 스펙 품질 체크리스트 (완료됨)
└── tasks.md             # Phase 2 (/speckit-tasks 가 생성)
```

### Source Code (repository root)

```text
todo-app/
├── app/
│   └── styles/
│       └── app.css                 # [수정] 날짜 칸 이미지·첨부 컨트롤 스타일 (기존 토큰)
├── components/
│   ├── CalendarView.tsx             # [수정] 칸 이미지 표시 + 첨부/교체/삭제 UI
│   └── MobileApp.tsx                # [수정] MobileCalendar 동일 적용
├── lib/
│   ├── types.ts                     # [수정] DayImage 타입 추가
│   └── dayImages.ts                 # [신규] 타입 지정 데이터 접근 모듈 (Storage+DB)
├── utils/supabase/                  # [기존] client.ts 사용
└── supabase/
    └── migrations/
        └── 0001_day_images.sql      # [신규] 테이블·RLS·Storage 버킷 마이그레이션
```

**Structure Decision**: 저장소 루트의 단일 Next.js 프로젝트. 백엔드 계층은
Supabase가 담당하므로 별도 서버 디렉터리 없음. 데이터 접근은 `lib/dayImages.ts`
한 모듈로 모으고, 그 모듈만 `utils/supabase/client.ts`를 호출한다(헌법 IV).

## Phase 0 — Research

Output: [research.md](./research.md)

Technical Context의 모든 항목이 결정됨 — NEEDS CLARIFICATION 마커 없음.
스펙이 `/speckit-plan`으로 미뤘던 인증 의존성은 "Supabase 익명 인증"으로 확정.
research.md가 각 선택의 근거와 기각한 대안을 기록한다.

## Phase 1 — Design Artifacts

Outputs:

- [data-model.md](./data-model.md) — `DayImage` 엔티티, `day_images` 스키마,
  RLS 정책, Storage 버킷 정책, `lib/dayImages.ts` 함수 계약.
- [quickstart.md](./quickstart.md) — 스펙의 사용자 스토리·성공 기준에 연결된
  수동 검증 스크립트.
- `contracts/` — **생략**. 외부에 노출하는 API가 없는 UI 앱이며(001 선례 동일),
  데이터 계층 함수 시그니처는 data-model.md에 기록한다.

### Agent context update

`CLAUDE.md`의 `<!-- SPECKIT START -->` / `<!-- SPECKIT END -->` 구간을 본 계획
파일을 가리키도록 갱신한다.

## Constitution Re-Check (post-design)

Phase 1 설계는 새 기술·새 추상화를 도입하지 않는다. Supabase는 헌법 v2.0.0이
이미 채택한 스택이고, 데이터 접근은 단일 모듈로 제한된다. 게이트 전부 PASS 유지.

## Deployment (Vercel)

- `.env.local`은 `.gitignore` 대상이므로 Vercel 프로젝트 설정에
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 등록해야 한다.
- Supabase 대시보드에서 **익명 로그인(Anonymous sign-ins)**을 활성화해야 한다 —
  비활성 상태면 `signInAnonymously()`가 실패한다.

## Out of Scope (이번 반복)

- 기기 간 이미지 동기화 (US2 시나리오 2, SC-003) — 익명 사용자는 기기별로
  분리되므로 실제 로그인 인증 도입 시점으로 보류.
- 이미지 자르기·필터·다중 첨부, 카메라 직접 촬영, URL로 가져오기.

## Complexity Tracking

정당화할 위반 없음.
