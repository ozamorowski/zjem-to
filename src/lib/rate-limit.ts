import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

export function clientIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip");
}

function hashIp(ip: string): string {
  const salt = process.env.SUPABASE_SECRET_KEY ?? "";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** true = można zgłaszać. Zapisuje próbę, jeśli limit nie przekroczony. */
export async function takeRateLimit(db: SupabaseClient, ip: string | null): Promise<boolean> {
  const ipHash = hashIp(ip ?? "unknown");
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const { count, error } = await db
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (error) throw error;
  if ((count ?? 0) >= MAX_PER_WINDOW) return false;
  const ins = await db.from("submissions").insert({ ip_hash: ipHash });
  if (ins.error) throw ins.error;
  return true;
}
