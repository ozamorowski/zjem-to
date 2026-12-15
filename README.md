# Zjem to

Obywatelska mapa miejsc, gdzie pod blokami wyrzucane jest jedzenie (szkodzi psom, przyciąga lisy i dziki).

Stack: Next.js 16 + Supabase (baza + zdjęcia) + Leaflet/OpenStreetMap, hosting Vercel.

## Start lokalnie

```bash
cp .env.example .env.local   # uzupełnij klucze z Supabase
npm install
npm run dev
```

## Baza

Wklej po kolei pliki z `supabase/migrations/` (0001, 0002) w Supabase → SQL Editor → Run.

## Zmienne środowiskowe

| Nazwa | Gdzie |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (publishable) |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys (secret) – tylko serwer |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare → Turnstile (opcjonalne, puste = bez captchy) |
| `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile – tylko serwer |

## Zgłoszenia (`/zglos`)

- Pinezka z GPS, można przesunąć lub kliknąć na mapie. Czas domyślnie „teraz” (max 7 dni wstecz).
- Opcjonalnie: zdjęcie (zmniejszane w przeglądarce do 1600 px), rodzaj jedzenia, komentarz.
- Ochrona: captcha Turnstile + limit 5 zgłoszeń / 10 min z jednego IP (tabela `submissions`, IP hashowane).

## Start (launch)

1. Supabase: projekt + SQL z `supabase/migrations/`.
2. Vercel: import repo, zmienne z tabeli wyżej, Deploy.
3. (Opcjonalnie) Cloudflare Turnstile: dodaj domenę z Vercela, wklej klucze, Redeploy.
4. Wydrukuj `/plakat` (QR do formularza) i powieś na klatkach/tablicach ogłoszeń.
5. Podziel się linkiem na grupach osiedlowych. Podgląd linku (OG image) generuje się sam.
