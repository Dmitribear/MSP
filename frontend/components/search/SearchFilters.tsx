"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Stethoscope,
  Syringe,
  Tags,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CITIES } from "@/lib/mock-data";
import { getCategories } from "@/lib/api/endpoints";
import { formatPriceShort } from "@/lib/utils";
import type { SearchFilters } from "@/types";

interface SearchFiltersProps {
  filters: SearchFilters;
  onChange: (updates: Partial<SearchFilters>) => void;
  onReset: () => void;
}

const SORT_OPTIONS: Array<{ value: NonNullable<SearchFilters["sortBy"]>; label: string }> = [
  { value: "price_asc", label: "Цена: по возрастанию" },
  { value: "price_desc", label: "Цена: по убыванию" },
  { value: "rating", label: "По рейтингу" },
  { value: "distance", label: "По расстоянию" },
  { value: "updated", label: "По дате обновления" },
];

const RATING_OPTIONS = [4.8, 4.6, 4.4, 4.0];

function categoryIcon(name: string): LucideIcon {
  const normalized = name.toLowerCase();
  if (normalized.includes("анализ") || normalized.includes("лаборатор")) return FlaskConical;
  if (normalized.includes("диагност") || normalized.includes("узи") || normalized.includes("мрт")) return Activity;
  if (normalized.includes("врач") || normalized.includes("прием") || normalized.includes("приём")) return Stethoscope;
  if (normalized.includes("процед") || normalized.includes("вакцин")) return Syringe;
  if (normalized.includes("кардио") || normalized.includes("серд")) return HeartPulse;
  if (normalized.includes("чекап")) return ClipboardList;
  return Tags;
}

export function SearchFilters({ filters, onChange, onReset }: SearchFiltersProps) {
  const [priceRange, setPriceRange] = useState<[number, number]>([
    filters.minPrice ?? 0,
    filters.maxPrice ?? 50000,
  ]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    setPriceRange([filters.minPrice ?? 0, filters.maxPrice ?? 50000]);
  }, [filters.minPrice, filters.maxPrice]);

  const hasActive =
    filters.category ||
    filters.city ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.onlineBooking ||
    filters.ratingMin ||
    filters.officialSource ||
    filters.verifiedOnly ||
    filters.openNow ||
    filters.freshOnly ||
    (filters.sortBy && filters.sortBy !== "price_asc");

  return (
    <aside className="space-y-6 rounded-[24px] bg-white p-4 shadow-[0_18px_60px_-52px_rgba(15,42,30,.38)] ring-1 ring-[#e3ebe6] sm:bg-transparent sm:p-0 sm:shadow-none sm:ring-0">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#10251f]">
          <SlidersHorizontal className="h-4 w-4" />
          Фильтры
        </h3>
        {hasActive && (
          <Button variant="ghost" size="sm" onClick={onReset} className="h-8 gap-1 rounded-full text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Сбросить
          </Button>
        )}
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Сортировка</label>
        <Select
          value={filters.sortBy ?? "price_asc"}
          onValueChange={(value) => onChange({ sortBy: value as SearchFilters["sortBy"] })}
        >
          <SelectTrigger className="mt-2 h-11 rounded-2xl bg-white text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Город</label>
        <Select
          value={filters.city ?? "all"}
          onValueChange={(value) => onChange({ city: value === "all" ? undefined : value })}
        >
          <SelectTrigger className="mt-2 h-11 rounded-2xl bg-white text-sm">
            <SelectValue placeholder="Все города" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все города</SelectItem>
            {CITIES.map((city) => (
              <SelectItem key={city.id} value={city.name}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Категория</label>
        <div className="mt-2 space-y-1.5">
          {categories.map((category) => {
            const Icon = categoryIcon(category);
            const active = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onChange({ category: active ? undefined : category })}
                className={`flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-sm transition-all ${
                  active
                    ? "bg-green-50 text-green-700 shadow-sm"
                    : "text-slate-600 hover:bg-[#f5faf6] hover:text-[#10251f]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate text-left">{category}</span>
                </span>
                {active && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Диапазон цен</label>
        <div className="mt-4 px-1">
          <Slider
            min={0}
            max={50000}
            step={500}
            value={priceRange}
            onValueChange={(value) => {
              const [min, max] = value as [number, number];
              setPriceRange([min, max]);
              onChange({
                minPrice: min > 0 ? min : undefined,
                maxPrice: max < 50000 ? max : undefined,
              });
            }}
          />
          <div className="mt-2 flex justify-between text-xs font-medium text-slate-500">
            <span>{formatPriceShort(priceRange[0])}</span>
            <span>{formatPriceShort(priceRange[1])}</span>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Рейтинг клиники</label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {RATING_OPTIONS.map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange({ ratingMin: filters.ratingMin === rating ? undefined : rating })}
              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-sm font-semibold transition-all ${
                filters.ratingMin === rating
                  ? "border-green-300 bg-green-50 text-green-700"
                  : "border-[#e1ebe5] bg-white text-[#10251f] hover:bg-[#f5faf6]"
              }`}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {rating}+
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Дополнительно</label>
        {[
          ["onlineBooking", "Онлайн-запись"],
          ["officialSource", "Официальный источник"],
          ["verifiedOnly", "Проверенные клиники"],
          ["openNow", "Открыто сейчас"],
          ["freshOnly", "Цена обновлена до 30 дней"],
        ].map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center gap-2.5 rounded-2xl px-1 py-1 text-sm text-[#10251f]">
            <Checkbox
              checked={Boolean(filters[key as keyof SearchFilters])}
              onCheckedChange={(value) => onChange({ [key]: Boolean(value) } as Partial<SearchFilters>)}
            />
            <span>{label}</span>
            {key === "officialSource" && <ShieldCheck className="ml-auto h-4 w-4 text-green-700" />}
          </label>
        ))}
      </div>
    </aside>
  );
}
