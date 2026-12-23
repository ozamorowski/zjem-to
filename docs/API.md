# API

Publiczne REST API, z którego korzysta strona i z którego skorzysta aplikacja mobilna. Bez logowania.

## `GET /api/reports?days=N`

Zgłoszenia z ostatnich `N` dni (bez `days` = wszystkie, max 5000). Ukryte przez moderację nie są zwracane.
Odpowiedź cache'owana na CDN 30 s.

```json
[
  {
    "id": "uuid",
    "lat": 52.2297,
    "lng": 21.0122,
    "reported_at": "2026-12-14T20:00:00.000Z",
    "food_type": "pieczywo | mieso_kosci | resztki_obiadowe | inne | null",
    "comment": "string | null",
    "photo_path": "2026-12-14/uuid.jpg | null",
    "created_at": "ISO"
  }
]
```

Zdjęcie: `{SUPABASE_URL}/storage/v1/object/public/report-photos/{photo_path}`.

## `POST /api/reports`

`multipart/form-data`:

| Pole | Wymagane | Opis |
|---|---|---|
| `lat`, `lng` | tak | liczby |
| `reported_at` | tak | ISO 8601; max 7 dni wstecz, nie z przyszłości |
| `food_type` | nie | jak wyżej |
| `comment` | nie | max 500 znaków |
| `photo` | nie | JPG/PNG/WEBP, max 4 MB (zmniejsz po stronie klienta) |
| `cf-turnstile-response` | gdy captcha włączona | token Cloudflare Turnstile |

Odpowiedzi: `201` (zgłoszenie), `400` (`{"error": "komunikat po polsku"}`), `429` (limit 5 / 10 min / IP), `500`.

## `POST /api/reports/{id}/flag`

„Zgłoś nadużycie”. Limit 10 / 10 min / IP. 3 flagi = automatyczne ukrycie do decyzji moderatora.
