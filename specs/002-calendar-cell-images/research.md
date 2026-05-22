# Phase 0 Research: 캘린더 날짜 칸 이미지

**Feature**: `002-calendar-cell-images` | **Date**: 2026-05-22

Technical Context에 NEEDS CLARIFICATION 마커는 없다. 아래는 각 기술 결정의
근거와 기각한 대안 기록이다.

## R1. 이미지 바이너리 저장 위치

**Decision**: 이미지 파일은 Supabase Storage 버킷에 저장하고, Postgres에는
날짜·소유자·storage 경로 메타데이터만 둔다.

**Rationale**: Storage는 파일 전송·CDN·용량 한도에 최적화돼 있다. 날짜별 조회는
Postgres가 빠르다. 역할을 분리하면 캘린더 한 달 조회 시 가벼운 메타데이터만
읽고 이미지는 필요할 때 URL로 받는다.

**Alternatives considered**: 이미지를 base64로 Postgres 컬럼에 저장 — 행이
비대해지고 CDN 캐싱이 안 되며 조회가 느려져 기각.

## R2. 사용자 구분 / 인증

**Decision**: Supabase 익명 인증. 세션이 없으면 앱 로드 시
`signInAnonymously()`를 호출해 안정적인 `auth.uid()`를 확보한다.

**Rationale**: 헌법 v2.0.0 원칙 IV는 사용자 데이터 테이블에 RLS를 요구하고
RLS는 `auth.uid()`가 필요하다. 익명 인증은 로그인 UI 없이 이 조건을 충족한다.

**Alternatives considered**:
- 인증 없이 단일 공유 테이블 — 헌법 IV의 RLS 필수 조항 위반, 기각.
- 이번에 이메일 인증 전체 구현 — 별도 기능 규모라 본 기능 범위 밖, 기각.

**Trade-off**: 익명 사용자는 기기·브라우저별로 분리된다. 따라서 기기 간
동기화(US2 시나리오 2, SC-003)는 이번 반복에서 빠지며, 실제 로그인 도입 시
재검토한다.

## R3. 이미지 비공개 보장 방식

**Decision**: 비공개(private) Storage 버킷 `day-images`를 쓰고, 이미지를
렌더할 때마다 짧은 만료 시간의 서명 URL(signed URL)을 생성한다.

**Rationale**: FR-010은 이미지가 올린 사용자에게만 보일 것을 요구한다. 비공개
버킷 + 버킷 RLS는 다른 사용자의 객체 접근을 차단한다.

**Alternatives considered**: 공개 버킷 + 추측 불가능한 경로 — URL만 알면
누구나 접근 가능해 "비공개"가 아니므로 기각.

## R4. 칸당 이미지 1개 보장

**Decision**: `day_images` 테이블에 `UNIQUE (user_id, image_date)` 제약을 두고,
첨부·교체는 upsert로 처리한다.

**Rationale**: FR-009를 DB 차원에서 보장한다. 교체(US3)는 같은 키 upsert로
자연스럽게 기존 행을 덮어쓴다.

**Alternatives considered**: 애플리케이션 코드로만 1개 보장 — 동시성·버그에
취약해 기각.

## R5. 형식·용량 검증

**Decision**: 업로드 전 클라이언트에서 형식(jpeg/png/webp/gif)과 용량(≤5MB)을
검사하고, Storage 버킷의 허용 MIME·용량 한도를 백스톱으로 둔다.

**Rationale**: 클라이언트 검사는 즉시 피드백(FR-007/008)을 주고, 버킷 한도는
검사를 우회한 요청을 막는다.

## R6. 칸 안 이미지 표시

**Decision**: 날짜 칸 배경 영역에 이미지를 `object-fit: cover`로 채우고,
날짜 숫자와 할 일 칩은 그 위에 가독성 있는 레이어로 얹는다. 자르기 UI 없음.

**Rationale**: 헌법 II(단순성). FR-006(숫자·칩 가독성 유지)은 오버레이 대비로
해결한다.

**Alternatives considered**: 업로드 시 자르기 에디터 제공 — 범위 초과로 기각.

## R7. 배포 (Vercel)

**Decision**: Vercel에 배포하며 `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 Vercel 프로젝트 환경변수로 등록한다.

**Rationale**: `.env.local`은 `.gitignore` 대상이라 저장소에 포함되지 않으므로
배포 환경에는 별도로 값을 넣어야 한다. 두 값 모두 공개 가능한 publishable 키다.

## R8. Next.js 16 주의

**Decision**: 구현 시 `AGENTS.md` 지침대로 `node_modules/next/dist/docs/`의
관련 문서를 먼저 확인한다.

**Rationale**: 프로젝트가 Next.js 16을 쓰며 API·관례가 학습 데이터와 다를 수
있다고 `AGENTS.md`가 명시한다.

## 미해결 사항

없음. Phase 1로 진행한다.
