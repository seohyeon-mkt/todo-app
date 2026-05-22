# Phase 1 Data Model: 캘린더 날짜 칸 이미지

**Feature**: `002-calendar-cell-images` | **Date**: 2026-05-22

## Entity: DayImage (날짜 이미지)

특정 사용자의 특정 날짜에 연결된 이미지 하나. 한 사용자·한 날짜 조합당 최대
하나 존재한다.

### Database table: `public.day_images`

| Column | Type | Rules |
|--------|------|-------|
| `id` | `uuid` | PK, `default gen_random_uuid()` |
| `user_id` | `uuid` | NOT NULL, `default auth.uid()`, `references auth.users(id) on delete cascade` |
| `image_date` | `date` | NOT NULL — 이미지가 연결된 날짜 |
| `storage_path` | `text` | NOT NULL — `day-images` 버킷 내 객체 경로 |
| `created_at` | `timestamptz` | NOT NULL, `default now()` |

**제약**: `UNIQUE (user_id, image_date)` — FR-009(칸당 이미지 1개)를 DB 차원에서
보장. 첨부·교체는 이 키 기준 upsert.

### Row Level Security

테이블에 RLS 활성화. 4개 정책 모두 `auth.uid() = user_id` 기준:

- select / insert / update / delete — 자기 행만 접근 (FR-010).

### Storage bucket: `day-images`

- **public**: false (비공개)
- **file_size_limit**: 5 MB (FR-008)
- **allowed_mime_types**: `image/jpeg`, `image/png`, `image/webp`, `image/gif` (FR-007)
- **객체 경로 규칙**: `{user_id}/{image_date}` (예: `a1b2c3/2026-05-22`).
  확장자를 경로에 넣지 않으므로 교체 시 같은 경로 upsert로 덮어쓴다.
- **Storage RLS**: `storage.objects`에 select/insert/update/delete 정책 —
  `bucket_id = 'day-images' AND (storage.foldername(name))[1] = auth.uid()::text`.

### Migration

`supabase/migrations/0001_day_images.sql` — 위 테이블·제약·RLS 정책·버킷·Storage
정책을 한 마이그레이션으로 생성한다. 프로젝트 `lzkxrslatpimrcpqiila`에 적용하고
SQL을 저장소에 커밋한다 (헌법 IV: 스키마 변경은 마이그레이션으로).

## TypeScript types (`lib/types.ts` 추가)

```ts
export interface DayImage {
  id: string;
  imageDate: string;   // ISO 'YYYY-MM-DD'
  storagePath: string;
  createdAt: string;   // ISO datetime
}

// 렌더링용 — 서명 URL 포함
export type DayImageWithUrl = DayImage & { url: string };
```

`user_id`는 RLS가 서버에서 강제하므로 클라이언트 타입에 두지 않는다.

## Data access contract (`lib/dayImages.ts` 신규)

이 모듈만 `utils/supabase/client.ts`를 호출한다 (헌법 IV: 단일 접근 계층).

| Function | Signature | 동작 |
|----------|-----------|------|
| `ensureAnonymousSession` | `() => Promise<void>` | 세션이 없으면 `signInAnonymously()` 호출 |
| `listMonthImages` | `(year: number, monthIndex0: number) => Promise<Record<string, DayImageWithUrl>>` | 해당 월의 이미지 행 조회, `image_date`를 키로 한 맵 반환, 각 항목에 서명 URL 부여 |
| `attachDayImage` | `(imageDate: string, file: File) => Promise<DayImageWithUrl>` | 형식·용량 검증 → Storage upsert 업로드 → 행 upsert → 서명 URL 포함 반환 |
| `removeDayImage` | `(imageDate: string) => Promise<void>` | `day_images` 행 삭제 + Storage 객체 삭제 |

### Validation rules (클라이언트, Storage 한도가 백스톱)

- **형식**: `file.type` ∈ {`image/jpeg`, `image/png`, `image/webp`, `image/gif`}.
  아니면 첨부 거부 + 안내 메시지 (FR-007).
- **용량**: `file.size` ≤ 5 MB. 초과 시 거부 + 안내 메시지 (FR-008).
- **날짜**: `imageDate`는 유효한 ISO 날짜이며 현재 보고 있는 달의 칸이어야 한다
  (인접 월 칸 제외 — Assumptions).

## State transitions

| 현재 상태 | 액션 | 결과 |
|-----------|------|------|
| 이미지 없음 | `attachDayImage` | 이미지 있음 (행+객체 생성) |
| 이미지 있음 | `attachDayImage` | 이미지 교체 (같은 키 upsert, 객체 덮어쓰기) — US3 |
| 이미지 있음 | `removeDayImage` | 이미지 없음 (행+객체 삭제) — US3 |

모든 전이 후 캘린더 화면은 새로고침 없이 즉시 갱신된다 (FR-011).
