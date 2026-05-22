import { createClient } from "@/utils/supabase/client";
import type { DayImage, DayImageWithUrl } from "@/lib/types";

// 캘린더 날짜 칸 이미지 데이터 접근 계층 (헌법 IV: utils/supabase/ 만 호출).

const BUCKET = "day-images";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const SIGNED_URL_TTL = 60 * 60; // 1시간

let client: ReturnType<typeof createClient> | null = null;
function db() {
  if (!client) client = createClient();
  return client;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

interface DayImageRow {
  id: string;
  image_date: string;
  storage_path: string;
  created_at: string;
}

function rowToDayImage(row: DayImageRow): DayImage {
  return {
    id: row.id,
    imageDate: row.image_date,
    storagePath: row.storage_path,
    createdAt: row.created_at,
  };
}

/** 클라이언트 검증: 통과 시 null, 실패 시 사용자용 안내 메시지. */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "지원하지 않는 형식입니다. JPG · PNG · WebP · GIF 이미지만 첨부할 수 있어요.";
  }
  if (file.size > MAX_BYTES) {
    return "이미지가 너무 큽니다. 5MB 이하 파일을 선택해 주세요.";
  }
  return null;
}

/** 세션이 없으면 익명 로그인. */
export async function ensureAnonymousSession(): Promise<void> {
  const supabase = db();
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(`익명 로그인에 실패했어요: ${error.message}`);
}

async function currentUserId(): Promise<string> {
  const { data } = await db().auth.getUser();
  const id = data.user?.id;
  if (!id) throw new Error("사용자 세션을 찾을 수 없어요.");
  return id;
}

async function signUrl(storagePath: string): Promise<string> {
  const { data, error } = await db()
    .storage.from(BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL);
  if (error || !data) {
    throw new Error(`이미지 URL 생성에 실패했어요: ${error?.message ?? ""}`);
  }
  return data.signedUrl;
}

/** 해당 월의 날짜 이미지를 image_date 키 맵으로 반환 (각 항목에 서명 URL 포함). */
export async function listMonthImages(
  year: number,
  monthIndex0: number,
): Promise<Record<string, DayImageWithUrl>> {
  await ensureAnonymousSession();
  const first = `${year}-${pad(monthIndex0 + 1)}-01`;
  const lastDay = new Date(year, monthIndex0 + 1, 0).getDate();
  const last = `${year}-${pad(monthIndex0 + 1)}-${pad(lastDay)}`;

  const { data, error } = await db()
    .from("day_images")
    .select("id, image_date, storage_path, created_at")
    .gte("image_date", first)
    .lte("image_date", last);
  if (error) throw new Error(`이미지를 불러오지 못했어요: ${error.message}`);

  const result: Record<string, DayImageWithUrl> = {};
  for (const row of (data ?? []) as DayImageRow[]) {
    const dayImage = rowToDayImage(row);
    result[dayImage.imageDate] = {
      ...dayImage,
      url: await signUrl(dayImage.storagePath),
    };
  }
  return result;
}

/** 이미지를 첨부(또는 교체)하고 서명 URL 포함 결과를 반환. */
export async function attachDayImage(
  imageDate: string,
  file: File,
): Promise<DayImageWithUrl> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  await ensureAnonymousSession();
  const userId = await currentUserId();
  const storagePath = `${userId}/${imageDate}`;

  const { error: uploadError } = await db()
    .storage.from(BUCKET)
    .upload(storagePath, file, { upsert: true, contentType: file.type });
  if (uploadError) {
    throw new Error(`이미지 업로드에 실패했어요: ${uploadError.message}`);
  }

  const { data, error } = await db()
    .from("day_images")
    .upsert(
      { user_id: userId, image_date: imageDate, storage_path: storagePath },
      { onConflict: "user_id,image_date" },
    )
    .select("id, image_date, storage_path, created_at")
    .single();
  if (error || !data) {
    throw new Error(`이미지 정보 저장에 실패했어요: ${error?.message ?? ""}`);
  }

  const dayImage = rowToDayImage(data as DayImageRow);
  return { ...dayImage, url: await signUrl(storagePath) };
}

/** 날짜 이미지를 행·객체 모두 삭제. */
export async function removeDayImage(imageDate: string): Promise<void> {
  await ensureAnonymousSession();
  const userId = await currentUserId();
  const storagePath = `${userId}/${imageDate}`;

  const { error: dbError } = await db()
    .from("day_images")
    .delete()
    .eq("image_date", imageDate);
  if (dbError) throw new Error(`이미지 삭제에 실패했어요: ${dbError.message}`);

  await db().storage.from(BUCKET).remove([storagePath]);
}
