/** Publiczny adres strony. Na Vercelu ustawia się sam (VERCEL_PROJECT_PRODUCTION_URL). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const SITE_NAME = "Zjem to";
export const SITE_DESCRIPTION =
  "Obywatelska mapa miejsc, gdzie pod blokami wyrzucane jest jedzenie. Chronimy psy, nie dokarmiamy lisów i dzików.";
