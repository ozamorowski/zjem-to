import "server-only";
import { FOOD_TYPES, type FoodType, type Report } from "@/lib/reports";
import { MAP_CENTER } from "@/lib/site";
import { AUTO_HIDE_FLAGS, LIMITS, type AdminReport, type LimitKind, type Store } from "./types";

/** Tryb demo: dane w pamięci serwera, znikają po restarcie. */
type State = { reports: AdminReport[]; hits: Map<string, number[]> };

const COMMENTS: Record<FoodType | "none", (string | null)[]> = {
  pieczywo: ["Chleb rozrzucony na trawniku", "Bułki pod klatką", null],
  mieso_kosci: ["Kości z kurczaka pod oknem", "Kości przy piaskownicy", null],
  resztki_obiadowe: ["Cały garnek makaronu przy śmietniku", "Ziemniaki i sos na trawniku", null],
  inne: ["Ktoś znowu wysypał resztki z balkonu", null],
  none: ["Coś rozsypane pod blokiem", null],
};

function seed(): AdminReport[] {
  const types = Object.keys(FOOD_TYPES) as FoodType[];
  // deterministyczny pseudo-los, żeby demo wyglądało tak samo po każdym starcie
  let s = 42;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const hot = [
    [0.004, -0.006, 14],
    [-0.007, 0.009, 9],
    [0.011, 0.012, 6],
  ] as const;
  const out: AdminReport[] = [];
  const now = Date.now();
  let i = 0;
  const push = (lat: number, lng: number) => {
    const t = new Date(now - rnd() * 30 * 86400000).toISOString();
    const food = rnd() < 0.15 ? null : types[Math.floor(rnd() * types.length)];
    out.push({
      id: `demo-${i++}`,
      lat,
      lng,
      reported_at: t,
      created_at: t,
      food_type: food,
      comment: pick(COMMENTS[food ?? "none"]),
      photo_path: null,
      hidden: false,
      flags: 0,
    });
  };
  for (const [dlat, dlng, n] of hot)
    for (let k = 0; k < n; k++)
      push(MAP_CENTER.lat + dlat + (rnd() - 0.5) * 0.0006, MAP_CENTER.lng + dlng + (rnd() - 0.5) * 0.0009);
  for (let k = 0; k < 25; k++)
    push(MAP_CENTER.lat + (rnd() - 0.5) * 0.04, MAP_CENTER.lng + (rnd() - 0.5) * 0.06);
  // przykładowy spam do moderacji
  out[out.length - 1] = { ...out[out.length - 1], comment: "KUP TANIO!!! www.spam.example", food_type: "inne", flags: 2 };
  return out.sort((a, b) => b.reported_at.localeCompare(a.reported_at));
}

const g = globalThis as unknown as { __zjemDemo?: State };
function state(): State {
  return (g.__zjemDemo ??= { reports: seed(), hits: new Map() });
}

function strip(r: AdminReport): Report {
  const { hidden, flags, ...rest } = r;
  void hidden;
  void flags;
  return rest;
}

export const memoryStore: Store = {
  async list(days) {
    const since = days && days > 0 ? Date.now() - days * 86400000 : 0;
    return state()
      .reports.filter((r) => !r.hidden && Date.parse(r.reported_at) >= since)
      .map(strip);
  },

  async listAdmin() {
    return [...state().reports].sort((a, b) => b.flags - a.flags || b.reported_at.localeCompare(a.reported_at));
  },

  async takeLimit(kind: LimitKind, ipHash: string) {
    const key = `${kind}:${ipHash}`;
    const now = Date.now();
    const hits = (state().hits.get(key) ?? []).filter((t) => t > now - LIMITS[kind].windowMs);
    if (hits.length >= LIMITS[kind].max) return false;
    state().hits.set(key, [...hits, now]);
    return true;
  },

  async create(r, photo) {
    const photo_path = photo
      ? `data:${photo.type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`
      : null;
    const row: AdminReport = {
      ...r,
      id: crypto.randomUUID(),
      photo_path,
      created_at: new Date().toISOString(),
      hidden: false,
      flags: 0,
    };
    const st = state();
    st.reports = [row, ...st.reports].sort((a, b) => b.reported_at.localeCompare(a.reported_at)).slice(0, 2000);
    return strip(row);
  },

  async flag(id) {
    const r = state().reports.find((x) => x.id === id);
    if (!r) return;
    r.flags += 1;
    if (r.flags >= AUTO_HIDE_FLAGS) r.hidden = true;
  },

  async setHidden(id, hidden) {
    const r = state().reports.find((x) => x.id === id);
    if (r) r.hidden = hidden;
  },

  async remove(id) {
    const st = state();
    st.reports = st.reports.filter((x) => x.id !== id);
  },
};
