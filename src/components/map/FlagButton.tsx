"use client";

import { useState } from "react";

/** "Zgłoś nadużycie" w dymku pinezki. */
export function FlagButton({ id }: { id: string }) {
  const [state, setState] = useState<
    "idle" | "confirm" | "sending" | "done" | "error"
  >("idle");

  async function send() {
    setState("sending");
    const res = await fetch(`/api/reports/${encodeURIComponent(id)}/flag`, {
      method: "POST",
    }).catch(() => null);
    setState(res?.ok ? "done" : "error");
  }

  return body();

  function body() {
    const cls = "mt-1 self-start text-xs underline";
    if (state === "done")
      return (
        <span className="mt-1 text-xs text-emerald-700">
          Dziękujemy, sprawdzimy to.
        </span>
      );
    if (state === "error")
      return (
        <span className="mt-1 text-xs text-red-700">
          Nie udało się. Spróbuj później.
        </span>
      );
    if (state === "confirm" || state === "sending")
      return (
        <span className="mt-1 flex gap-2 text-xs">
          Spam lub nieprawda?
          <button
            onClick={send}
            disabled={state === "sending"}
            className="font-semibold text-red-700 underline"
          >
            Tak, zgłoś
          </button>
          <button onClick={() => setState("idle")} className="underline">
            Anuluj
          </button>
        </span>
      );
    return (
      <button
        onClick={() => setState("confirm")}
        className={`${cls} text-zinc-500`}
      >
        🚩 Zgłoś nadużycie
      </button>
    );
  }
}
