"use client";

import { useEffect, useRef } from "react";
import type { Clinic } from "@/types";
import { cn } from "@/lib/utils";

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface MapViewProps {
  clinics: Clinic[];
  selectedClinic?: Clinic | null;
  onSelect?: (clinic: Clinic) => void;
  className?: string;
  minHeight?: number;
  /** Auto-fit the view to the markers. Disable once the user drives the map. */
  autoFit?: boolean;
  /** Fires on user pan/zoom with the current viewport bounds. */
  onBoundsChange?: (bounds: MapBounds) => void;
}

function formatMarkerLabel(clinic: Clinic, index: number) {
  const price = (clinic as Clinic & { price?: number | string }).price;
  if (price !== undefined && price !== null) {
    return `от ${Number(price).toLocaleString("ru-RU")} ₸`;
  }
  return String(index + 1);
}

function build2GisUrl(clinic: Clinic) {
  return `https://2gis.kz/search/${encodeURIComponent([clinic.name, clinic.address, clinic.city].filter(Boolean).join(", "))}`;
}

export function MapView({ clinics, selectedClinic, onSelect, className, minHeight = 400, autoFit = true, onBoundsChange }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<{ map: any; L: any; markers: Map<string, any>; fitted?: boolean; fittedKey?: string } | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onBoundsChangeRef = useRef(onBoundsChange);
  onBoundsChangeRef.current = onBoundsChange;

  useEffect(() => {
    if (!containerRef.current) return;

    import("leaflet").then((L) => {
      if (!containerRef.current) return;

      if (!stateRef.current) {
        const map = L.map(containerRef.current, {
          zoomControl: false,
          attributionControl: true,
          scrollWheelZoom: true,
        }).setView([43.238, 76.945], 12);

        L.control.zoom({ position: "bottomright" }).addTo(map);
        L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 20,
        }).addTo(map);
        map.on("moveend", () => {
          const b = map.getBounds();
          onBoundsChangeRef.current?.({
            north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest(),
          });
        });
        stateRef.current = { map, L, markers: new Map() };
      }

      const { map, markers } = stateRef.current;
      markers.forEach((marker) => marker.remove());
      markers.clear();

      const toShow = clinics.filter((clinic) => clinic.lat && clinic.lon);
      if (toShow.length === 0) return;

      const prices = toShow
        .map((clinic) => Number((clinic as Clinic & { price?: number | string }).price))
        .filter((price) => Number.isFinite(price) && price > 0);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const maxPrice = prices.length ? Math.max(...prices) : 0;
      const tierOf = (clinic: Clinic): string => {
        const price = Number((clinic as Clinic & { price?: number | string }).price);
        if (!Number.isFinite(price) || price <= 0 || maxPrice === minPrice) return "msp-pin--mid";
        const ratio = (price - minPrice) / (maxPrice - minPrice);
        return ratio <= 0.34 ? "msp-pin--cheap" : ratio >= 0.67 ? "msp-pin--high" : "msp-pin--mid";
      };

      toShow.forEach((clinic, index) => {
        const isSelected = selectedClinic?.id === clinic.id;
        const label = formatMarkerLabel(clinic, index);
        const markerClass = `msp-pin ${tierOf(clinic)} ${isSelected ? "msp-pin--selected" : ""}`;
        const icon = L.divIcon({
          className: markerClass,
          html: `<div class="msp-pin__body"><span class="msp-pin__index">${index + 1}</span><span>${label}</span></div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          popupAnchor: [0, -20],
        });

        const routeUrl = build2GisUrl(clinic);
        const rating = clinic.rating
          ? `<div style="color:#64748b;font-size:12px;margin-top:4px">★ ${clinic.rating} (${clinic.reviewCount ?? 0})</div>`
          : "";
        const marker = L.marker([clinic.lat!, clinic.lon!], { icon, riseOnHover: true })
          .addTo(map)
          .bindPopup(
            `<div style="min-width:220px;font-family:Inter,system-ui,sans-serif">
              <strong style="display:block;color:#10251f;font-size:14px;margin-bottom:4px">${clinic.name}</strong>
              <div style="color:#64748b;font-size:12px;line-height:1.45">${clinic.address}</div>
              ${rating}
              <a href="${routeUrl}" target="_blank" rel="noreferrer" style="display:inline-flex;margin-top:10px;border-radius:999px;background:#15803d;color:white;font-weight:700;font-size:12px;padding:8px 12px;text-decoration:none">Построить маршрут</a>
            </div>`,
            { className: "msp-popup" }
          );

        marker.on("click", () => onSelectRef.current?.(clinic));
        markers.set(clinic.id, marker);
      });

      const fittedKey = toShow.map((clinic) => clinic.id).join(",");
      if (autoFit && (!stateRef.current.fitted || stateRef.current.fittedKey !== fittedKey)) {
        const bounds = L.latLngBounds(toShow.map((clinic) => [clinic.lat!, clinic.lon!] as [number, number]));
        map.fitBounds(bounds, { padding: [52, 52], maxZoom: 14 });
        stateRef.current.fitted = true;
        stateRef.current.fittedKey = fittedKey;
      }
    });
  }, [clinics, selectedClinic?.id]);

  useEffect(() => {
    if (!stateRef.current || !selectedClinic?.lat || !selectedClinic?.lon) return;
    stateRef.current.map.flyTo([selectedClinic.lat, selectedClinic.lon], 15, { duration: 0.75 });
    stateRef.current.markers.get(selectedClinic.id)?.openPopup();
  }, [selectedClinic]);

  useEffect(() => {
    return () => {
      if (stateRef.current) {
        stateRef.current.map.remove();
        stateRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div
        ref={containerRef}
        role="application"
        aria-label="Карта клиник"
        className={cn("h-full w-full overflow-hidden rounded-[28px] border border-[#dfe9e3]", className)}
        style={{ minHeight }}
      />
    </>
  );
}
