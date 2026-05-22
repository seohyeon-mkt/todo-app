-- Feature 002-calendar-cell-images: 캘린더 날짜 칸 이미지
-- day_images 테이블 + RLS + 비공개 Storage 버킷 + Storage 정책

-- 1. Table -----------------------------------------------------------------
create table if not exists public.day_images (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  image_date   date not null,
  storage_path text not null,
  created_at   timestamptz not null default now(),
  unique (user_id, image_date)
);

alter table public.day_images enable row level security;

-- 2. Table RLS policies (자기 행만 접근) ------------------------------------
create policy "day_images_select_own" on public.day_images
  for select to authenticated using (auth.uid() = user_id);

create policy "day_images_insert_own" on public.day_images
  for insert to authenticated with check (auth.uid() = user_id);

create policy "day_images_update_own" on public.day_images
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "day_images_delete_own" on public.day_images
  for delete to authenticated using (auth.uid() = user_id);

-- 3. Private Storage bucket -------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'day-images', 'day-images', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- 4. Storage object policies (객체는 {user_id}/... 경로) --------------------
create policy "day_images_storage_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'day-images'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "day_images_storage_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'day-images'
              and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "day_images_storage_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'day-images'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "day_images_storage_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'day-images'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
