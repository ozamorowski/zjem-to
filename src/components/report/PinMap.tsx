"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

const pinIcon = L.divIcon({
  className: "",
  html: '<div style="font-size:32px;line-height:32px;transform:translate(-50%,-100%)">📍</div>',
  iconSize: [0, 0],
});

export type LatLng = { lat: number; lng: number };

function Recenter({ pos }: { pos: LatLng }) {
  const map = useMap();
  useEffect(() => {
    map.setView(pos, Math.max(map.getZoom(), 17));
  }, [map, pos]);
  return null;
}

function ClickToMove({ onChange }: { onChange: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onChange(e.latlng) });
  return null;
}

export default function PinMap({
  pos,
  center,
  onChange,
}: {
  pos: LatLng | null;
  center: LatLng;
  onChange: (p: LatLng) => void;
}) {
  return (
    <MapContainer center={pos ?? center} zoom={pos ? 17 : 12} className="h-72 w-full rounded-xl" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickToMove onChange={onChange} />
      {pos && (
        <>
          <Recenter pos={pos} />
          <Marker
            position={pos}
            icon={pinIcon}
            draggable
            eventHandlers={{ dragend: (e) => onChange((e.target as L.Marker).getLatLng()) }}
          />
        </>
      )}
    </MapContainer>
  );
}
