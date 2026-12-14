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
  food_type?: FoodType | null;
  comment?: string | null;
};

export function parseNewReport(input: unknown): NewReport | string {
  if (typeof input !== "object" || input === null) return "Nieprawidłowe dane";
  const { lat, lng, food_type, comment } = input as Record<string, unknown>;
  if (typeof lat !== "number" || lat < -90 || lat > 90) return "Brak lub zła szerokość geograficzna";
  if (typeof lng !== "number" || lng < -180 || lng > 180) return "Brak lub zła długość geograficzna";
  if (food_type != null && !(typeof food_type === "string" && food_type in FOOD_TYPES))
    return "Nieznany rodzaj jedzenia";
  if (comment != null && (typeof comment !== "string" || comment.length > 500))
    return "Komentarz max 500 znaków";
  return {
    lat,
    lng,
    food_type: (food_type as FoodType) ?? null,
    comment: (comment as string)?.trim() || null,
  };
}
