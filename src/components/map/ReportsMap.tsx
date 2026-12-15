"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { HeatLayer } from "leaflet.heat";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { FOOD_TYPES, formatDate, photoUrl, type Report } from "@/lib/reports";
import { MAP_CENTER } from "@/lib/site";
import { FlagButton } from "./FlagButton";

export type MapMode = "pins" | "heat";
export type Focus = { lat: number; lng: number; seq: number } | null;


function Heat({ reports }: { reports: Report[] }) {
  const map = useMap();
  const points = useMemo(() => reports.map((r) => [r.lat, r.lng, 1] as [number, number, number]), [reports]);
  useEffect(() => {
    const layer = new HeatLayer(points, {
      radius: 25,
      blur: 18,
      max: 4,
      maxZoom: 14,
      minOpacity: 0.35,
      gradient: { 0.3: "#fde047", 0.6: "#f97316", 1: "#dc2626" },
    }) as unknown as Leaflet.Layer;
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [map, points]);
  return null;
}

/** Dopasowuje widok do zgłoszeń przy pierwszym załadowaniu i przy kliknięciu hotspotu. */
function ViewControl({ reports, focus }: { reports: Report[]; focus: Focus }) {
  const map = useMap();
  const hasData = reports.length > 0;
  useEffect(() => {
    if (!hasData) return;
    const lats = reports.map((r) => r.lat);
    const lngs = reports.map((r) => r.lng);
    map.fitBounds(
      [
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      ],
      { padding: [30, 30], maxZoom: 16 },
    );
    // tylko raz, gdy pojawią się dane
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasData, map]);
  useEffect(() => {
    if (focus) map.setView([focus.lat, focus.lng], 18);
  }, [focus, map]);
  return null;
}

export default function ReportsMap({ reports, mode, focus }: { reports: Report[]; mode: MapMode; focus: Focus }) {
  return (
    <MapContainer center={MAP_CENTER} zoom={13} className="h-full w-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ViewControl reports={reports} focus={focus} />
      {mode === "heat" && <Heat reports={reports} />}
      {mode === "pins" &&
        reports.map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.lat, r.lng]}
            radius={8}
            pathOptions={{ color: "#fff", weight: 2, fillColor: "#dc2626", fillOpacity: 0.9 }}
          >
            {/* closeOnClick=false: inaczej klik w "Zgłoś nadużycie" zamyka dymek */}
            <Popup closeOnClick={false}>
              <div className="flex max-w-56 flex-col gap-1 text-sm">
                <strong>{r.food_type ? FOOD_TYPES[r.food_type] : "Jedzenie"}</strong>
                <span className="text-zinc-500">{formatDate(r.reported_at)}</span>
                {r.comment && <span>{r.comment}</span>}
                {r.photo_path && (
                  <a href={photoUrl(r.photo_path)} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl(r.photo_path)} alt="Zdjęcie zgłoszenia" className="mt-1 max-h-40 rounded" loading="lazy" />
                  </a>
                )}
                <FlagButton id={r.id} />
              </div>
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}
