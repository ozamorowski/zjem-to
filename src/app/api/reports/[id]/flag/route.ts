import { NextResponse } from "next/server";
import { clientIp, hashIp, store } from "@/lib/store";

/** POST /api/reports/:id/flag – "zgłoś nadużycie". 3 flagi = automatyczne ukrycie. */
export async function POST(req: Request, ctx: RouteContext<"/api/reports/[id]/flag">) {
  const { id } = await ctx.params;
  if (!/^[\w-]{1,64}$/.test(id)) return NextResponse.json({ error: "Złe id" }, { status: 400 });
  try {
    if (!(await store.takeLimit("flag", hashIp(clientIp(req)))))
      return NextResponse.json({ error: "Za dużo zgłoszeń nadużyć. Spróbuj później." }, { status: 429 });
    await store.flag(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("POST flag", e);
    return NextResponse.json({ error: "Błąd serwera" }, { status: 500 });
  }
}
