import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Klient serwerowy z secret key. Nigdy nie importuj w komponentach klienta. */
export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Brak NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}
