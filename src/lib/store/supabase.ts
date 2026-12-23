import "server-only";
import { publicClient } from "@/lib/supabase";
import { adminClient } from "@/lib/supabase-admin";
import type { Report } from "@/lib/reports";
import { LIMITS, type AdminReport, type Store } from "./types";

const BUCKET = "report-photos";
const PUBLIC_COLS = "id, lat, lng, reported_at, food_type, comment, photo_path, created_at";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export const supabaseStore: Store = {
  async list(days) {
    let q = publicClient().from("reports").select(PUBLIC_COLS).order("reported_at", { ascending: false }).limit(5000);
    if (days && days > 0) q = q.gte("reported_at", new Date(Date.now() - days * 86400000).toISOString());
    const { data, error } = await q;
    if (error) throw error;
    return data as Report[];
  },

  async listAdmin() {
    const { data, error } = await adminClient()
      .from("reports")
      .select(`${PUBLIC_COLS}, hidden, flags`)
      .order("flags", { ascending: false })
      .order("reported_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return data as AdminReport[];
  },

  async takeLimit(kind, ipHash) {
    const db = adminClient();
    const since = new Date(Date.now() - LIMITS[kind].windowMs).toISOString();
    const { count, error } = await db
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("kind", kind)
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (error) throw error;
    if ((count ?? 0) >= LIMITS[kind].max) return false;
    const ins = await db.from("submissions").insert({ ip_hash: ipHash, kind });
    if (ins.error) throw ins.error;
    return true;
  },

  async create(r, photo) {
    const db = adminClient();
    let photo_path: string | null = null;
    if (photo) {
      photo_path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${EXT[photo.type]}`;
      const up = await db.storage.from(BUCKET).upload(photo_path, photo, { contentType: photo.type });
      if (up.error) throw up.error;
    }
    const { data, error } = await db.from("reports").insert({ ...r, photo_path }).select(PUBLIC_COLS).single();
    if (error) {
      if (photo_path) await db.storage.from(BUCKET).remove([photo_path]);
      throw error;
    }
    return data as Report;
  },

  async flag(id) {
    const { error } = await adminClient().rpc("flag_report", { report_id: id });
    if (error) throw error;
  },

  async setHidden(id, hidden) {
    const { error } = await adminClient().from("reports").update({ hidden }).eq("id", id);
    if (error) throw error;
  },

  async remove(id) {
    const db = adminClient();
    const { data } = await db.from("reports").select("photo_path").eq("id", id).single();
    const { error } = await db.from("reports").delete().eq("id", id);
    if (error) throw error;
    if (data?.photo_path) await db.storage.from(BUCKET).remove([data.photo_path]);
  },
};
