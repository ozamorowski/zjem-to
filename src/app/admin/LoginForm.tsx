"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ demo }: { demo: boolean }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mx-auto flex w-full max-w-sm flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-6">
      <h1 className="text-xl font-bold">Panel moderacji</h1>
      <input
        type="password"
        name="password"
        required
        autoFocus
        placeholder="Hasło"
        className="rounded-lg border border-zinc-300 px-3 py-2"
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="rounded-full bg-emerald-600 px-5 py-2 font-medium text-white disabled:opacity-50">
        {pending ? "Sprawdzam…" : "Zaloguj"}
      </button>
      {demo && <p className="text-xs text-zinc-500">Tryb demo: hasło to <code>demo</code>.</p>}
    </form>
  );
}
