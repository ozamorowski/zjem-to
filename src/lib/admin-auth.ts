import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { IS_DEMO } from "@/lib/site";

export const ADMIN_COOKIE = "zjem_admin";

/** Hasło admina. W trybie demo bez ADMIN_PASSWORD: "demo". Poza demo bez hasła panel jest wyłączony. */
export function adminPassword(): string | null {
  return process.env.ADMIN_PASSWORD || (IS_DEMO ? "demo" : null);
}

function sign(password: string): string {
  return createHmac("sha256", password).update("zjem-admin-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: string): boolean {
  const pw = adminPassword();
  return !!pw && safeEqual(sign(input), sign(pw));
}

export function sessionToken(): string | null {
  const pw = adminPassword();
  return pw ? sign(pw) : null;
}

export async function isAdmin(): Promise<boolean> {
  const token = sessionToken();
  const got = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!token && !!got && safeEqual(got, token);
}
