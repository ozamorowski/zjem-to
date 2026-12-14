import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase";
import { adminClient } from "@/lib/supabase-admin";
import { parseNewReport, PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/reports";
import { verifyCaptcha } from "@/lib/captcha";
import { clientIp, takeRateLimit } from "@/lib/rate-limit";

const BUCKET = "report-photos";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function GET() {
  const { data, error } = await publicClient()
    .from("reports")
    .select("*")
    .order("reported_at", { ascending: false })
    .limit(1000);
  if (error) return fail(error.message, 500);
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  try {
    return await createReport(req);
  } catch (e) {
    console.error("POST /api/reports", e);
    return fail("Błąd serwera. Spróbuj później.", 500);
  }
}

async function createReport(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Nieprawidłowe dane", 400);

  const parsed = parseNewReport(Object.fromEntries(form));
  if (typeof parsed === "string") return fail(parsed, 400);

  const photo = form.get("photo");
  const file = photo instanceof File && photo.size > 0 ? photo : null;
  if (file && !PHOTO_TYPES.includes(file.type)) return fail("Zdjęcie musi być JPG, PNG lub WEBP", 400);
  if (file && file.size > PHOTO_MAX_BYTES) return fail("Zdjęcie za duże (max 4 MB)", 400);

  const ip = clientIp(req);
  const token = form.get("cf-turnstile-response");
  if (!(await verifyCaptcha(typeof token === "string" ? token : null, ip)))
    return fail("Weryfikacja captcha nie powiodła się. Spróbuj ponownie.", 400);

  const db = adminClient();
  if (!(await takeRateLimit(db, ip))) return fail("Za dużo zgłoszeń. Spróbuj za kilka minut.", 429);

  let photo_path: string | null = null;
  if (file) {
    photo_path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${EXT[file.type]}`;
    const up = await db.storage.from(BUCKET).upload(photo_path, file, { contentType: file.type });
    if (up.error) return fail("Nie udało się zapisać zdjęcia", 500);
  }

  const { data, error } = await db.from("reports").insert({ ...parsed, photo_path }).select().single();
  if (error) {
    if (photo_path) await db.storage.from(BUCKET).remove([photo_path]);
    return fail("Nie udało się zapisać zgłoszenia", 500);
  }
  return NextResponse.json(data, { status: 201 });
}
