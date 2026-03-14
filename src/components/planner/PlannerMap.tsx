"use client";

import { useEffect, useRef } from "react";
import type { DayPlan } from "@/planner/types";

type Props = {
  dayPlans: DayPlan[];
  activeDayIndex: number;
  activeStopIndex: number | null;
};

export function PlannerMap({
  dayPlans,
  activeDayIndex,
  activeStopIndex,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<import("leaflet").Marker[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !mapRef.current || dayPlans.length === 0)
      return;

    const init = async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      await import("leaflet-defaulticon-compatibility");
      await import("leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css");

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const dayPlan = dayPlans[activeDayIndex];
      if (!dayPlan || dayPlan.stops.length === 0) return;

      const coords = dayPlan.stops.map((s) => [
        s.destination.lat,
        s.destination.lng,
      ]) as [number, number][];

      const center =
        coords.length === 1
          ? coords[0]
          : [
              coords.reduce((a, c) => a + c[0], 0) / coords.length,
              coords.reduce((a, c) => a + c[1], 0) / coords.length,
            ];

      const map = L.map(mapRef.current!).setView(center as [number, number], 10);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      mapInstanceRef.current = map;

      const polyline = L.polyline(coords, {
        color: "#d97706",
        weight: 4,
      }).addTo(map);

      map.fitBounds(polyline.getBounds(), { padding: [30, 30] });

      dayPlan.stops.forEach((stop, idx) => {
        const isActive = idx === activeStopIndex;
        const marker = L.marker([stop.destination.lat, stop.destination.lng])
          .addTo(map)
          .bindPopup(
            `<strong>${stop.destination.name.en}</strong><br/>${stop.startTime} - ${stop.endTime}`
          );

        if (isActive) {
          marker.openPopup();
        }

        markersRef.current.push(marker);
      });

      return () => {
        if (mapInstanceRef.current === map && typeof map?.remove === "function") {
          try {
            map.remove();
          } catch {
            // Map may already be destroyed by subsequent init
          }
          mapInstanceRef.current = null;
        }
      };
    };

    const cleanup = init();
    return () => {
      cleanup.then((fn) => fn?.());
    };
  }, [dayPlans, activeDayIndex, activeStopIndex]);

  return (
    <div
      ref={mapRef}
      className="h-full min-h-[400px] w-full rounded-lg"
      style={{ minHeight: 400 }}
    />
  );
}
