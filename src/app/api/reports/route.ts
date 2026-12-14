import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase";
import { adminClient } from "@/lib/supabase-admin";
import { parseNewReport } from "@/lib/reports";

export async function GET() {
  const { data, error } = await publicClient()
    .from("reports")
    .select("*")
    .order("reported_at", { ascending: false })
    .limit(1000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// TODO (krok 2): rate limit + captcha + upload zdjęcia
export async function POST(req: Request) {
  const parsed = parseNewReport(await req.json().catch(() => null));
  if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });
  const { data, error } = await adminClient().from("reports").insert(parsed).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
