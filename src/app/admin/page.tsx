import type { Metadata } from "next";
import { Suspense } from "react";
import { adminPassword, isAdmin } from "@/lib/admin-auth";
import { FOOD_TYPES, formatDate, photoUrl } from "@/lib/reports";
import { IS_DEMO } from "@/lib/site";
import { store, type AdminReport } from "@/lib/store";
import { deleteReport, hideReport, logout, showReport } from "./actions";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Moderacja", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-zinc-500">Ładuję…</p>}>
      <Admin />
    </Suspense>
  );
}

async function Admin() {
  if (!adminPassword())
    return (
      <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
        Panel wyłączony. Ustaw zmienną <code>ADMIN_PASSWORD</code> w Vercelu.
      </p>
    );
  if (!(await isAdmin())) return <LoginForm demo={IS_DEMO} />;

  const reports = await store.listAdmin();
  const flagged = reports.filter((r) => r.flags > 0 && !r.hidden).length;
  const hidden = reports.filter((r) => r.hidden).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Moderacja</h1>
        <span className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800">🚩 do sprawdzenia: {flagged}</span>
        <span className="rounded-full bg-zinc-200 px-3 py-1 text-sm">🙈 ukryte: {hidden}</span>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm">wszystkie: {reports.length}</span>
        <form action={logout} className="ml-auto">
          <button className="text-sm underline">Wyloguj</button>
        </form>
      </div>
      <p className="text-sm text-zinc-500">
        Najpierw oflagowane. 3 flagi od użytkowników = automatyczne ukrycie. Ukryte nie są widoczne na mapie.
      </p>
      <ul className="flex flex-col gap-2">
        {reports.map((r) => (
          <Row key={r.id} r={r} />
        ))}
      </ul>
    </div>
  );
}

function Row({ r }: { r: AdminReport }) {
  const btn = "rounded-full border px-3 py-1 text-sm";
  return (
    <li
      className={`flex gap-3 rounded-xl border bg-white p-3 ${r.hidden ? "border-zinc-200 opacity-60" : r.flags > 0 ? "border-red-300" : "border-zinc-200"}`}
    >
      {r.photo_path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl(r.photo_path)} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />
      ) : (
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-2xl">🍞</div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <strong>{r.food_type ? FOOD_TYPES[r.food_type] : "Jedzenie"}</strong>
          <span className="text-zinc-500">{formatDate(r.reported_at)}</span>
          {r.flags > 0 && <span className="rounded bg-red-100 px-1.5 text-xs text-red-800">🚩 {r.flags}</span>}
          {r.hidden && <span className="rounded bg-zinc-200 px-1.5 text-xs">ukryte</span>}
        </div>
        {r.comment && <p className="break-words">{r.comment}</p>}
        <a
          href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=19/${r.lat}/${r.lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-emerald-700 underline"
        >
          {r.lat.toFixed(5)}, {r.lng.toFixed(5)}
        </a>
        <div className="mt-1 flex gap-2">
          <form action={r.hidden ? showReport : hideReport}>
            <input type="hidden" name="id" value={r.id} />
            <button className={`${btn} border-zinc-300`}>{r.hidden ? "Przywróć" : "Ukryj"}</button>
          </form>
          <form action={deleteReport}>
            <input type="hidden" name="id" value={r.id} />
            <button className={`${btn} border-red-300 text-red-700`}>Usuń na zawsze</button>
          </form>
        </div>
      </div>
    </li>
  );
}
