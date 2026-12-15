import "server-only";
import { createHash } from "node:crypto";
import { IS_DEMO } from "@/lib/site";
import { memoryStore } from "./memory";
import { supabaseStore } from "./supabase";
import type { Store } from "./types";

export type { AdminReport, Store } from "./types";

export const store: Store = IS_DEMO ? memoryStore : supabaseStore;

export function clientIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip");
}

export function hashIp(ip: string | null): string {
  const salt = process.env.SUPABASE_SECRET_KEY ?? "demo";
  return createHash("sha256").update(`${salt}:${ip ?? "unknown"}`).digest("hex");
}
