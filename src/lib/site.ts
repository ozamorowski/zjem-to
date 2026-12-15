/** Publiczny adres strony. Na Vercelu ustawia się sam (VERCEL_PROJECT_PRODUCTION_URL). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const SITE_NAME = "Zjem to";
export const SITE_DESCRIPTION =
  "Obywatelska mapa miejsc, gdzie pod blokami wyrzucane jest jedzenie. Chronimy psy, nie dokarmiamy lisów i dzików.";

/** Tryb demo: brak kluczy Supabase -> dane przykładowe w pamięci. */
export const IS_DEMO = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Środek mapy (Twoje miasto). NEXT_PUBLIC_MAP_CENTER="52.2297,21.0122" */
export const MAP_CENTER = (() => {
  const [lat, lng] = (process.env.NEXT_PUBLIC_MAP_CENTER ?? "52.2297,21.0122").split(",").map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : { lat: 52.2297, lng: 21.0122 };
})();
