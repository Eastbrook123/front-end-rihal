"use client";

import { useEffect, useRef } from "react";
import type { Destination } from "@/types/destination";

type Props = {
  destination: Destination;
  className?: string;
};

export function DestinationMap({ destination, className = "" }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const container = mapRef.current;
    if (!container) return;

    let map: import("leaflet").Map | null = null;

    const initMap = async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      await import("leaflet-defaulticon-compatibility");
      await import("leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css");

      if (!container.isConnected) return;

      map = L.map(container).setView([destination.lat, destination.lng], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      L.marker([destination.lat, destination.lng])
        .addTo(map)
        .bindPopup(destination.name.en);
    };

    initMap();

    return () => {
      if (map) {
        map.remove();
        map = null;
      }
    };
  }, [destination.lat, destination.lng, destination.name.en]);

  return (
    <div
      ref={mapRef}
      className={`h-64 w-full rounded-lg ${className}`}
      style={{ minHeight: 256 }}
    />
  );
}
