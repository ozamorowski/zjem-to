# Aplikacja mobilna – plan

Stan dziś: strona działa jak aplikacja (PWA). Na telefonie: „Dodaj do ekranu głównego”. Ikona, pełny ekran,
GPS i aparat działają. **Na start to wystarczy.** Natywna aplikacja ma sens, gdy będą potrzebne
powiadomienia push na iPhonie lub obecność w sklepach.

Backend jest gotowy: aplikacja mobilna użyje tego samego API (`docs/API.md`).

## Rekomendowana droga

### Etap 1: Android w Google Play przez TWA (najtaniej, ~1 dzień)

TWA (Trusted Web Activity) to aplikacja Android, która otwiera naszą stronę pełnoekranowo. Zero nowego kodu UI.

1. Konto Google Play Console (jednorazowa opłata).
2. `npx @bubblewrap/cli init --manifest https://TWOJA-DOMENA/manifest.webmanifest`
3. `bubblewrap build` → plik `.aab` do wgrania w Play Console.
4. W Vercel ustaw `ANDROID_PACKAGE_NAME` i `ANDROID_SHA256_FINGERPRINTS` (odcisk klucza z Play Console → App signing).
   Endpoint `/.well-known/assetlinks.json` jest już gotowy.

### Etap 2: iPhone + Android przez Capacitor (gdy potrzebny push/App Store)

Apple odrzuca aplikacje będące „tylko stroną w ramce”, więc na iOS trzeba dodać natywne funkcje.
Capacitor opakowuje stronę i daje dostęp do natywnych wtyczek:

- `@capacitor/geolocation` – dokładniejszy GPS
- `@capacitor/camera` – aparat
- `@capacitor/push-notifications` – np. „nowe zgłoszenie 100 m od Ciebie”

Konfiguracja: `server.url` = adres produkcyjny (aplikacja ładuje stronę z Vercela, aktualizacje bez sklepu).
Wymaga konta Apple Developer (opłata roczna) i Maca do zbudowania wersji iOS.

### Alternatywa: osobna aplikacja React Native (Expo)

Najlepsze wrażenia, ale to drugi kod UI do utrzymania. Warto dopiero przy dużej liczbie użytkowników.

## Do zrobienia przy natywnej aplikacji

- [ ] Captcha: Turnstile wymaga domeny. W aplikacji natywnej użyć WebView z domeną produkcyjną (Capacitor `server.url`) albo zastąpić captchę weryfikacją urządzenia (Play Integrity / App Attest).
- [ ] CORS dla `/api/*`, jeśli aplikacja będzie wołać API z innego originu.
- [ ] Polityka prywatności pod stałym adresem (sklepy wymagają) – można użyć `/o-projekcie`.
- [ ] Ikony i zrzuty ekranu do sklepów (ikona: `public/icons/icon-512.png`).
