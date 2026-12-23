"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { ADMIN_COOKIE, checkPassword, isAdmin, sessionToken } from "@/lib/admin-auth";
import { store } from "@/lib/store";

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const pw = String(form.get("password") ?? "");
  // proste spowolnienie zgadywania
  await new Promise((r) => setTimeout(r, 500));
  if (!checkPassword(pw)) return "Złe hasło";
  (await cookies()).set(ADMIN_COOKIE, sessionToken()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  refresh();
  return null;
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  refresh();
}

async function guard(form: FormData): Promise<string> {
  if (!(await isAdmin())) throw new Error("Brak dostępu");
  const id = String(form.get("id") ?? "");
  if (!/^[\w-]{1,64}$/.test(id)) throw new Error("Złe id");
  return id;
}

export async function hideReport(form: FormData) {
  await store.setHidden(await guard(form), true);
  refresh();
}

export async function showReport(form: FormData) {
  await store.setHidden(await guard(form), false);
  refresh();
}

export async function deleteReport(form: FormData) {
  await store.remove(await guard(form));
  refresh();
}
