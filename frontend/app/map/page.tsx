"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart, MapPin, Navigation, Search, SlidersHorizontal, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapView, type MapBounds } from "@/components/map/MapView";
import { TrustScore } from "@/components/trust/TrustScore";
import { useClinics } from "@/lib/hooks/useClinic";
import { calculateClinicTrust } from "@/lib/trust";
import { cn } from "@/lib/utils";
import { MOCK_PRICES } from "@/lib/mock-data";
import { useUserActivity } from "@/lib/hooks/useUserActivity";
import type { Clinic } from "@/types";

const chips = ["Все клиники", "Анализы", "Диагностика", "Рядом", "Открыто"];

function enrichWithPrice(clinics: Clinic[]) {
  return clinics.map((clinic) => {
    const real = (clinic as Clinic & { price?: number }).price;
    if (real != null) return clinic as Clinic & { price?: number };
    const clinicPrices = MOCK_PRICES.filter((price) => price.clinicId === clinic.id).map((price) => price.price);
    const minPrice = clinicPrices.length ? Math.min(...clinicPrices) : undefined;
    return { ...clinic, price: minPrice };
  });
}

function routeUrl(clinic: Clinic) {
  return `https://2gis.kz/search/${encodeURIComponent([clinic.name, clinic.address, clinic.city].filter(Boolean).join(", "))}`;
}

function matchesChip(clinic: Clinic & { price?: number }, activeChip: string) {
  if (activeChip === "Все клиники") return true;
  if (activeChip === "Рядом") return Number(clinic.distance ?? 999) <= 2.5;
  if (activeChip === "Открыто") return Boolean(clinic.isOpen);
  return clinic.categories?.includes(activeChip);
}

function ClinicCard({
  clinic,
  selected,
  onSelect,
}: {
  clinic: Clinic & { price?: number };
  selected?: boolean;
  onSelect: () => void;
}) {
  const activity = useUserActivity();
  const trust = calculateClinicTrust(clinic, MOCK_PRICES).score;
  const favorite = activity.store.isFavorite(clinic.id);
  const photo = clinic.photoUrl ?? clinic.gallery?.[0];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group w-full overflow-hidden rounded-[24px] bg-white text-left shadow-[0_16px_55px_-48px_rgba(15,42,30,.45)] ring-1 ring-[#e2ebe6] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_70px_-52px_rgba(15,42,30,.55)]",
        selected && "ring-2 ring-green-300"
      )}
    >
      <div className="grid grid-cols-[116px_1fr] gap-0">
        <div className="relative min-h-[132px] bg-[#eef8ef]">
          {photo ? (
            <Image src={photo} alt={clinic.name} fill sizes="116px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          ) : (
            <div className="flex h-full items-center justify-center text-xl font-bold text-green-700">
              {clinic.name.charAt(0)}
            </div>
          )}
          {clinic.price && (
            <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-1 text-[11px] font-bold text-green-700 shadow-sm">
              от {clinic.price.toLocaleString("ru-RU")} ₸
            </span>
          )}
        </div>

        <div className="min-w-0 p-3.5">
          <div className="mb-2">
            <div className="min-w-0">
              <p className="line-clamp-1 font-bold text-[#10251f]">{clinic.name}</p>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-green-700" />
                <span className="truncate">{clinic.address}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TrustScore score={trust} compact />
            <Badge variant={clinic.isOpen ? "green" : "secondary"} className="rounded-full">
              {clinic.isOpen ? "Открыто" : "Закрыто"}
            </Badge>
            {clinic.rating && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {clinic.rating}
              </span>
            )}
            {clinic.distance && <span className="text-xs font-medium text-slate-500">{clinic.distance} км</span>}
          </div>

          <div className="mt-3 flex gap-2">
            <Button asChild size="sm" className="h-9 rounded-full px-3">
              <Link href={`/clinic/${clinic.id}`} onClick={(event) => event.stopPropagation()}>
                Открыть <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="h-9 rounded-full px-3">
              <a href={routeUrl(clinic)} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()} aria-label="Построить маршрут">
                <Navigation className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button
              size="sm"
              variant={favorite ? "default" : "outline"}
              className="h-9 rounded-full px-3"
              onClick={(event) => {
                event.stopPropagation();
                activity.store.toggleFavorite(clinic.id);
              }}
              aria-label={favorite ? "Убрать из избранного" : "Добавить в избранное"}
            >
              <Heart className={cn("h-3.5 w-3.5", favorite && "fill-white")} />
            </Button>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function MapPage() {
  const [selected, setSelected] = useState<(Clinic & { price?: number }) | null>(null);
  const [query, setQuery] = useState("");
  const [activeChip, setActiveChip] = useState("Все клиники");
  const [city, setCity] = useState("Алматы");
  const [liveSearch, setLiveSearch] = useState(false);
  const [areaBounds, setAreaBounds] = useState<MapBounds | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [openNow, setOpenNow] = useState(false);
  const boundsRef = useRef<MapBounds | null>(null);
  const { data: clinics = [], isLoading } = useClinics(city);

  const passesFilters = (clinic: Clinic & { price?: number }) => {
    if (maxPrice != null && clinic.price != null && clinic.price > maxPrice) return false;
    if (minRating != null && (clinic.rating ?? 0) < minRating) return false;
    if (openNow && !clinic.isOpen) return false;
    return true;
  };

  const resetFilters = () => {
    setMaxPrice(null);
    setMinRating(null);
    setOpenNow(false);
    setActiveChip("Все клиники");
    setQuery("");
  };

  const inArea = (clinic: Clinic) => {
    if (!areaBounds || clinic.lat == null || clinic.lon == null) return true;
    return (
      clinic.lat <= areaBounds.north && clinic.lat >= areaBounds.south &&
      clinic.lon <= areaBounds.east && clinic.lon >= areaBounds.west
    );
  };

  const handleBounds = (b: MapBounds) => {
    boundsRef.current = b;
    if (liveSearch) setAreaBounds(b);
  };

  const enriched = useMemo(() => enrichWithPrice(clinics), [clinics]);
  const filtered = enriched.filter((clinic) => {
    const textMatches =
      !query ||
      clinic.name.toLowerCase().includes(query.toLowerCase()) ||
      clinic.address.toLowerCase().includes(query.toLowerCase()) ||
      clinic.city.toLowerCase().includes(query.toLowerCase());
    return textMatches && matchesChip(clinic, activeChip) && inArea(clinic) && passesFilters(clinic);
  });
  const activeClinic = selected && filtered.some((clinic) => clinic.id === selected.id) ? selected : filtered[0] ?? null;

  useEffect(() => {
    const savedCity = window.localStorage.getItem("msp:selected-city");
    if (savedCity) setCity(savedCity);

    const onCityChange = (event: Event) => {
      const detail = (event as CustomEvent<{ city?: string }>).detail;
      if (detail?.city) setCity(detail.city);
    };

    window.addEventListener("msp:city-change", onCityChange);
    return () => window.removeEventListener("msp:city-change", onCityChange);
  }, []);

  // Switching city clears the "search this area" filter so all of the new
  // city's clinics show.
  useEffect(() => {
    setAreaBounds(null);
  }, [city]);

  useEffect(() => {
    if (typeof window === "undefined" || enriched.length === 0) return;
    const clinicId = new URLSearchParams(window.location.search).get("clinic");
    const clinic = enriched.find((item) => item.id === clinicId);
    if (clinic) setSelected(clinic);
  }, [enriched]);

  return (
    <div className="relative flex h-[calc(100svh-4rem)] overflow-hidden bg-[#f8fbf8] md:h-[calc(100vh-4rem)]">
      <aside className="hidden w-[430px] shrink-0 flex-col border-r border-[#e3ebe6] bg-white/95 md:flex">
        <div className="border-b border-[#edf1ee] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#10251f]">Клиники на карте</h1>
              <p className="mt-1 text-sm text-slate-500">{filtered.length} клиник рядом</p>
              <p className="mt-0.5 text-xs font-semibold text-green-700">{city}</p>
            </div>
            <Button size="icon" variant="outline" className="rounded-full" aria-label="Фильтры карты">
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Поиск клиник..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12 rounded-2xl border-[#dfe9e3] bg-white pl-9"
              aria-label="Поиск клиник на карте"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveChip(chip)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  activeChip === chip
                    ? "border-green-300 bg-green-50 text-green-700"
                    : "border-[#e1ebe5] bg-white text-[#10251f] hover:bg-green-50"
                )}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Filters (ref) */}
        <div className="border-b border-[#edf1ee] px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-[#10251f]">Фильтры</span>
            <button type="button" onClick={resetFilters} className="text-xs font-semibold text-green-700 hover:underline">
              Сбросить все
            </button>
          </div>

          <div className="mb-3">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">Цена до</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Любая", value: null },
                { label: "2 000 ₸", value: 2000 },
                { label: "5 000 ₸", value: 5000 },
                { label: "10 000 ₸", value: 10000 },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setMaxPrice(o.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    maxPrice === o.value ? "border-green-300 bg-green-50 text-green-700" : "border-[#e1ebe5] bg-white text-[#10251f] hover:bg-green-50"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">Рейтинг</span>
            <div className="flex flex-wrap gap-1.5">
              {[{ label: "4+", value: 4 }, { label: "4.5+", value: 4.5 }, { label: "5", value: 5 }].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setMinRating(minRating === o.value ? null : o.value)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    minRating === o.value ? "border-green-300 bg-green-50 text-green-700" : "border-[#e1ebe5] bg-white text-[#10251f] hover:bg-green-50"
                  )}
                >
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-[#10251f]">
            <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} className="h-4 w-4 accent-green-600" />
            Открыто сейчас
          </label>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 scrollbar-thin">
          {isLoading
            ? Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-[22px]" />)
            : filtered.map((clinic) => (
                <ClinicCard
                  key={clinic.id}
                  clinic={clinic}
                  selected={activeClinic?.id === clinic.id}
                  onSelect={() => setSelected(clinic)}
                />
              ))}
        </div>
      </aside>

      <div className="relative flex-1 p-0 md:p-4">
        <div className="absolute left-3 right-3 top-3 z-[500] md:hidden">
          <div className="relative rounded-2xl bg-white p-1 shadow-[0_18px_50px_-32px_rgba(15,42,30,.45)]">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Поиск клиник"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 rounded-xl border-0 bg-transparent pl-9 pr-3 shadow-none focus-visible:ring-0"
              aria-label="Поиск клиник на карте"
            />
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveChip(chip)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-2 text-xs font-semibold shadow-sm",
                  activeChip === chip ? "bg-green-600 text-white" : "bg-white text-[#10251f]"
                )}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Search-this-area controls (ref) */}
        <div className="pointer-events-none absolute inset-x-0 top-3 z-[600] flex justify-between gap-2 px-3 md:px-7 md:top-7">
          <label className="pointer-events-auto hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#10251f] shadow-[0_14px_40px_-26px_rgba(15,42,30,.55)] md:flex">
            <input
              type="checkbox"
              checked={liveSearch}
              onChange={(e) => {
                setLiveSearch(e.target.checked);
                setAreaBounds(e.target.checked ? boundsRef.current : null);
              }}
              className="h-4 w-4 accent-green-600"
            />
            Искать при перемещении карты
          </label>
          <button
            type="button"
            onClick={() => setAreaBounds(boundsRef.current)}
            className="pointer-events-auto ml-auto inline-flex items-center gap-2 rounded-full bg-[#10251f] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_40px_-22px_rgba(15,42,30,.7)] transition-transform hover:-translate-y-0.5"
          >
            <Search className="h-4 w-4" />
            Искать в этой области
          </button>
        </div>

        <MapView
          clinics={filtered}
          selectedClinic={activeClinic}
          onSelect={(clinic) => setSelected(clinic as Clinic & { price?: number })}
          onBoundsChange={handleBounds}
          autoFit={areaBounds == null && !liveSearch}
          className="rounded-none border-0 md:rounded-[28px] md:border"
          minHeight={560}
        />

        {activeClinic && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed inset-x-3 bottom-20 z-[500] md:hidden"
          >
            <ClinicCard clinic={activeClinic} selected onSelect={() => setSelected(activeClinic)} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
