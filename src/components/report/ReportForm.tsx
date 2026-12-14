"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { COMMENT_MAX, FOOD_TYPES } from "@/lib/reports";
import { shrinkImage } from "@/lib/image";
import { Turnstile, TURNSTILE_SITE_KEY } from "./Turnstile";
import type { LatLng } from "./PinMap";

const PinMap = dynamic(() => import("./PinMap"), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-xl bg-zinc-200" />,
});

// Domyślny środek mapy, zanim złapiemy GPS (centrum Polski). Zmień na swoje miasto.
const DEFAULT_CENTER: LatLng = { lat: 52.0, lng: 19.0 };

function toLocalInput(d: Date) {
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

type GpsState = "locating" | "ok" | "denied" | "error";

export function ReportForm() {
  const [pos, setPos] = useState<LatLng | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [gps, setGps] = useState<GpsState>("locating");
  const [time, setTime] = useState(() => toLocalInput(new Date()));
  const [foodType, setFoodType] = useState("");
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // setState tylko w callbackach GPS (asynchronicznie)
  const requestPosition = useCallback(() => {
    if (!("geolocation" in navigator)) {
      queueMicrotask(() => setGps("error"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setAccuracy(Math.round(p.coords.accuracy));
        setGps("ok");
      },
      (e) => setGps(e.code === e.PERMISSION_DENIED ? "denied" : "error"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);

  const locate = useCallback(() => {
    setGps("locating");
    requestPosition();
  }, [requestPosition]);

  useEffect(() => requestPosition(), [requestPosition]);

  function pickPhoto(file: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  const movePin = useCallback((p: LatLng) => {
    setPos({ lat: p.lat, lng: p.lng });
    setAccuracy(null);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!pos) return setError("Zaznacz miejsce na mapie");
    if (!time) return setError("Podaj czas znalezienia");
    if (TURNSTILE_SITE_KEY && !token) return setError("Potwierdź, że nie jesteś robotem");

    setSending(true);
    const fd = new FormData();
    fd.set("lat", String(pos.lat));
    fd.set("lng", String(pos.lng));
    fd.set("reported_at", new Date(time).toISOString());
    if (foodType) fd.set("food_type", foodType);
    if (comment.trim()) fd.set("comment", comment.trim());
    if (photo) fd.set("photo", await shrinkImage(photo));
    if (token) fd.set("cf-turnstile-response", token);

    try {
      const res = await fetch("/api/reports", { method: "POST", body: fd });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Coś poszło nie tak");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Coś poszło nie tak");
      setToken(null);
      setCaptchaKey((k) => k + 1);
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setDone(false);
    setFoodType("");
    setComment("");
    pickPhoto(null);
    setToken(null);
    setCaptchaKey((k) => k + 1);
    setTime(toLocalInput(new Date()));
    locate();
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl bg-emerald-50 p-8 text-center">
        <div className="text-5xl">✅</div>
        <h2 className="text-xl font-bold">Dziękujemy za zgłoszenie!</h2>
        <p className="text-zinc-600">Twoje zgłoszenie pojawi się na mapie.</p>
        <div className="flex gap-3">
          <Link href="/" className="rounded-full border border-emerald-600 px-5 py-2 font-medium text-emerald-700">
            Zobacz mapę
          </Link>
          <button onClick={reset} className="rounded-full bg-emerald-600 px-5 py-2 font-medium text-white">
            Zgłoś kolejne
          </button>
        </div>
      </div>
    );
  }

  const label = "text-sm font-semibold";
  const input = "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 focus:border-emerald-600 focus:outline-none";

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className={label}>Miejsce *</span>
          <button type="button" onClick={locate} className="text-sm text-emerald-700 underline">
            📡 Moja lokalizacja
          </button>
        </div>
        <PinMap pos={pos} center={DEFAULT_CENTER} onChange={movePin} />
        <p className="text-xs text-zinc-500">
          {gps === "locating" && "Szukam Twojej lokalizacji…"}
          {gps === "ok" && accuracy != null && `Lokalizacja z GPS (dokładność ~${accuracy} m). Przesuń pinezkę, jeśli trzeba.`}
          {gps === "ok" && accuracy == null && "Pinezka ustawiona ręcznie."}
          {gps === "denied" && "Brak zgody na lokalizację. Kliknij na mapie, żeby postawić pinezkę."}
          {gps === "error" && "Nie udało się pobrać lokalizacji. Kliknij na mapie, żeby postawić pinezkę."}
                  </p>
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className={label}>Kiedy znaleziono *</span>
        <input type="datetime-local" required value={time} max={toLocalInput(new Date())} onChange={(e) => setTime(e.target.value)} className={input} />
      </label>

      <label className="flex flex-col gap-1">
        <span className={label}>Rodzaj jedzenia</span>
        <select value={foodType} onChange={(e) => setFoodType(e.target.value)} className={input}>
          <option value="">— nie wiem / pomiń —</option>
          {Object.entries(FOOD_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-1">
        <span className={label}>Zdjęcie</span>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-200">
            📷 {photo ? "Zmień zdjęcie" : "Dodaj zdjęcie"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
          {photo && (
            <button type="button" onClick={() => pickPhoto(null)} className="text-sm text-zinc-500 underline">
              Usuń
            </button>
          )}
        </div>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Podgląd zdjęcia" className="mt-2 max-h-48 w-fit rounded-lg object-cover" />
        )}
      </div>

      <label className="flex flex-col gap-1">
        <span className={label}>Komentarz</span>
        <textarea
          value={comment}
          maxLength={COMMENT_MAX}
          rows={3}
          placeholder="Np. chleb pod klatką nr 3, leży od rana"
          onChange={(e) => setComment(e.target.value)}
          className={input}
        />
        <span className="self-end text-xs text-zinc-400">{comment.length}/{COMMENT_MAX}</span>
      </label>

      <Turnstile onToken={setToken} resetKey={captchaKey} />

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={sending || !pos}
        className="rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
      >
        {sending ? "Wysyłam…" : "Wyślij zgłoszenie"}
      </button>
      <p className="text-center text-xs text-zinc-500">Bez logowania. Zgłoszenia są publiczne.</p>
    </form>
  );
}
