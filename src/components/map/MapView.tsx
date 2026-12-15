"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FOOD_TYPES, formatDate, hotspots, reportsLabel, type FoodType, type Report } from "@/lib/reports";
import type { Focus, MapMode } from "./ReportsMap";

const ReportsMap = dynamic(() => import("./ReportsMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-zinc-200" />,
});

const RANGES = [
  { days: 1, label: "24 h" },
  { days: 7, label: "7 dni" },
  { days: 30, label: "30 dni" },
  { days: 0, label: "Wszystko" },
];

const chip = (active: boolean) =>
  `rounded-full px-3 py-1 text-sm font-medium border ${
    active ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-zinc-300 text-zinc-700 hover:border-emerald-600"
  }`;

export function MapView() {
  const [days, setDays] = useState(30);
  const [food, setFood] = useState<FoodType | "">("");
  const [mode, setMode] = useState<MapMode>("pins");
  const [data, setData] = useState<{ days: number; reports: Report[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/reports${days ? `?days=${days}` : ""}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Błąd");
        if (!cancelled) {
          setData({ days, reports: body as Report[] });
          setError(null);
        }
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Błąd"));
    return () => {
      cancelled = true;
    };
  }, [days]);

  const loading = data?.days !== days && !error;
  const reports = useMemo(
    () => (data?.reports ?? []).filter((r) => !food || r.food_type === food),
    [data, food],
  );
  const spots = useMemo(() => hotspots(reports), [reports]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button key={r.days} onClick={() => setDays(r.days)} className={chip(days === r.days)}>
            {r.label}
          </button>
        ))}
        <select
          value={food}
          onChange={(e) => setFood(e.target.value as FoodType | "")}
          className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-sm"
          aria-label="Rodzaj jedzenia"
        >
          <option value="">Każde jedzenie</option>
          {Object.entries(FOOD_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <div className="ml-auto flex overflow-hidden rounded-full border border-zinc-300 text-sm">
          <button onClick={() => setMode("pins")} className={`px-3 py-1 ${mode === "pins" ? "bg-zinc-800 text-white" : "bg-white"}`}>
            📍 Pinezki
          </button>
          <button onClick={() => setMode("heat")} className={`px-3 py-1 ${mode === "heat" ? "bg-zinc-800 text-white" : "bg-white"}`}>
            🔥 Mapa ciepła
          </button>
        </div>
      </div>

      <div className="relative h-[60vh] min-h-80 overflow-hidden rounded-xl border border-zinc-200">
        <ReportsMap reports={reports} mode={mode} focus={focus} />
        <div className="pointer-events-none absolute bottom-2 left-2 z-[1000] rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow">
          {loading ? "Ładuję…" : reportsLabel(reports.length)}
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {spots.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <h2 className="font-bold">Najczęściej zgłaszane miejsca</h2>
          <ol className="mt-2 flex flex-col divide-y divide-zinc-100">
            {spots.map((s, i) => (
              <li key={`${s.lat}-${s.lng}`}>
                <button
                  onClick={() => setFocus({ lat: s.lat, lng: s.lng, seq: Date.now() })}
                  className="flex w-full items-center gap-3 py-2 text-left hover:bg-zinc-50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm">
                    <strong>{reportsLabel(s.count)}</strong>
                    <span className="block text-zinc-500">ostatnie: {formatDate(s.last)}</span>
                  </span>
                  <span className="text-sm text-emerald-700">Pokaż →</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {!loading && !error && reports.length === 0 && (
        <p className="text-center text-zinc-500">
          Brak zgłoszeń w tym okresie.{" "}
          <Link href="/zglos" className="text-emerald-700 underline">Zgłoś pierwsze</Link>
        </p>
      )}
    </div>
  );
}
