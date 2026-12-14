export const FOOD_TYPES = {
  pieczywo: "Pieczywo",
  mieso_kosci: "Mięso / kości",
  resztki_obiadowe: "Resztki obiadowe",
  inne: "Inne",
} as const;

export type FoodType = keyof typeof FOOD_TYPES;

export type Report = {
  id: string;
  lat: number;
  lng: number;
  reported_at: string;
  food_type: FoodType | null;
  comment: string | null;
  photo_path: string | null;
  created_at: string;
};

export type NewReport = {
  lat: number;
  lng: number;
  reported_at: string;
  food_type: FoodType | null;
  comment: string | null;
};

export const COMMENT_MAX = 500;
export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000;

function num(v: unknown): number {
  return typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
}

/** Walidacja zgłoszenia. Zwraca dane albo komunikat błędu po polsku. */
export function parseNewReport(input: Record<string, unknown>, now = Date.now()): NewReport | string {
  const lat = num(input.lat);
  const lng = num(input.lng);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return "Zaznacz miejsce na mapie";
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return "Zaznacz miejsce na mapie";

  const t = typeof input.reported_at === "string" ? Date.parse(input.reported_at) : NaN;
  if (!Number.isFinite(t)) return "Podaj czas znalezienia";
  if (t > now + FUTURE_TOLERANCE_MS) return "Czas nie może być w przyszłości";
  if (t < now - MAX_AGE_MS) return "Zgłoszenie może dotyczyć maksymalnie ostatnich 7 dni";

  const food = input.food_type;
  if (food != null && food !== "" && !(typeof food === "string" && food in FOOD_TYPES))
    return "Nieznany rodzaj jedzenia";

  const comment = typeof input.comment === "string" ? input.comment.trim() : "";
  if (comment.length > COMMENT_MAX) return `Komentarz max ${COMMENT_MAX} znaków`;

  return {
    lat,
    lng,
    reported_at: new Date(t).toISOString(),
    food_type: food ? (food as FoodType) : null,
    comment: comment || null,
  };
}
