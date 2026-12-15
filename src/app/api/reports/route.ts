import { NextResponse } from "next/server";
import { parseNewReport, PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/reports";
import { verifyCaptcha } from "@/lib/captcha";
import { clientIp, hashIp, store } from "@/lib/store";

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** GET /api/reports?days=7 – zgłoszenia z ostatnich N dni (bez parametru: wszystkie, max 5000). */
export async function GET(req: Request) {
  const days = Number(new URL(req.url).searchParams.get("days"));
  try {
    const data = await store.list(Number.isFinite(days) ? days : 0);
    return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
  } catch (e) {
    console.error("GET /api/reports", e);
    return fail("Nie udało się pobrać zgłoszeń", 500);
  }
}

/** POST /api/reports (multipart/form-data): lat, lng, reported_at, food_type?, comment?, photo?, cf-turnstile-response? */
export async function POST(req: Request) {
  try {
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

    if (!(await store.takeLimit("report", hashIp(ip)))) return fail("Za dużo zgłoszeń. Spróbuj za kilka minut.", 429);

    return NextResponse.json(await store.create(parsed, file), { status: 201 });
  } catch (e) {
    console.error("POST /api/reports", e);
    return fail("Błąd serwera. Spróbuj później.", 500);
  }
}
