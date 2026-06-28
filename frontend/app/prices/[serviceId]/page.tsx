"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CalendarDays,
  Clock,
  ExternalLink,
  History,
  MapPin,
  Navigation,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ClinicSourceMenu } from "@/components/clinic/ClinicSourceMenu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResultsSkeleton } from "@/components/search/ResultsSkeleton";
import { TrustScore } from "@/components/trust/TrustScore";
import { searchPricesByService, getService } from "@/lib/api/endpoints";
import { api } from "@/lib/api/client";
import { CITIES } from "@/lib/mock-data";
import { cn, formatPrice, formatRelativeDate } from "@/lib/utils";
import { userActivityStore } from "@/store/userActivityStore";
import { useUserActivity } from "@/lib/hooks/useUserActivity";
import type { PriceRowOut, SearchFilters, ServicePrice } from "@/types";

function parsePrice(value: string | number | null): number | null {
  if (value === null || value === undefined) return null;
  const numberValue = typeof value === "string" ? parseFloat(value) : value;
  return Number.isNaN(numberValue) ? null : numberValue;
}

function build2GisUrl(clinicName: string, city?: string | null, address?: string | null) {
  return `https://2gis.kz/search/${encodeURIComponent([clinicName, address, city].filter(Boolean).join(", "))}`;
}

function isStalePrice(validFrom: string | null): boolean {
  if (!validFrom) return false;
  const diff = Date.now() - new Date(validFrom).getTime();
  return diff > 30 * 24 * 60 * 60 * 1000;
}

function PriceHistoryModal({
  clinicId,
  serviceId,
  clinicName,
  onClose,
}: {
  clinicId: string;
  serviceId: string;
  clinicName: string;
  onClose: () => void;
}) {
  const { data: history = [], isLoading } = useQuery({
    queryKey: ["price-history", clinicId, serviceId],
    queryFn: () =>
      api.get<Array<{ price: string | number; observed_at: string }>>(
        `/api/v1/prices/history/${clinicId}/${serviceId}`
      ),
    retry: false,
  });

  const chartData = [...history]
    .sort((a, b) => new Date(a.observed_at).getTime() - new Date(b.observed_at).getTime())
    .map((item) => ({
      date: new Date(item.observed_at).toLocaleDateString("ru-RU", { day: "2-digit", month: "short" }),
      price: parseFloat(String(item.price)),
    }));

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-lg rounded-[24px] border border-[#e3ebe6] bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#10251f]">История цены</h3>
            <p className="text-sm text-slate-500">{clinicName}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full" aria-label="Закрыть">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-sm text-slate-500">Загрузка...</div>
        ) : chartData.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-2xl bg-[#f8fbf8] text-sm text-slate-500">
            История цен пока не накоплена
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => formatPrice(value)} width={82} />
              <Tooltip
                formatter={(value: number) => [formatPrice(value), "Цена"]}
                contentStyle={{ borderRadius: 14, borderColor: "#dfe9e3" }}
              />
              <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={3} dot={{ r: 4, fill: "#16a34a" }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </motion.div>
    </div>
  );
}

function PriceControls({
  filters,
  onChange,
  onReset,
}: {
  filters: Partial<SearchFilters>;
  onChange: (updates: Partial<SearchFilters>) => void;
  onReset: () => void;
}) {
  return (
    <div className="mb-5 rounded-[24px] bg-white p-3 shadow-[0_18px_60px_-52px_rgba(15,42,30,.4)] ring-1 ring-[#e3ebe6]">
      <div className="grid gap-3 md:grid-cols-[1.1fr_1.1fr_repeat(3,auto)] md:items-center">
        <Select value={filters.city ?? "all"} onValueChange={(value) => onChange({ city: value === "all" ? undefined : value })}>
          <SelectTrigger className="h-11 rounded-2xl bg-white">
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

        <Select
          value={filters.sortBy ?? "price_asc"}
          onValueChange={(value) => onChange({ sortBy: value as SearchFilters["sortBy"] })}
        >
          <SelectTrigger className="h-11 rounded-2xl bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price_asc">Цена: по возрастанию</SelectItem>
            <SelectItem value="price_desc">Цена: по убыванию</SelectItem>
            <SelectItem value="rating">По рейтингу</SelectItem>
            <SelectItem value="distance">По расстоянию</SelectItem>
            <SelectItem value="updated">По дате обновления</SelectItem>
          </SelectContent>
        </Select>

        {[
          ["onlineBooking", "Онлайн-запись"],
          ["officialSource", "Официальный источник"],
          ["freshOnly", "Свежая цена"],
        ].map(([key, label]) => (
          <label key={key} className="flex h-11 items-center gap-2 rounded-2xl border border-[#e3ebe6] bg-white px-3 text-sm font-medium text-[#10251f]">
            <Checkbox
              checked={Boolean(filters[key as keyof SearchFilters])}
              onCheckedChange={(value) => onChange({ [key]: Boolean(value) } as Partial<SearchFilters>)}
            />
            {label}
          </label>
        ))}
      </div>
      <button type="button" onClick={onReset} className="mt-3 text-xs font-semibold text-slate-500 transition-colors hover:text-green-700">
        Сбросить фильтры
      </button>
    </div>
  );
}

function PriceClinicRow({
  item,
  isBest,
  index,
  serviceId,
  serviceName,
}: {
  item: PriceRowOut;
  isBest: boolean;
  index: number;
  serviceId: string;
  serviceName: string;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const price = parsePrice(item.price);
  const stale = isStalePrice(item.valid_from);
  const routeUrl = item.two_gis_url || build2GisUrl(item.clinic_name, item.city, item.address);
  const activity = useUserActivity();
  const isSubscribed = activity.subscriptions.some(
    (s) => s.serviceId === serviceId && s.clinicId === String(item.clinic_id)
  );

  const addAlert = () => {
    if (price === null) return;
    const alertItem: ServicePrice = {
      id: `${serviceId}-${item.clinic_id}`,
      clinicId: String(item.clinic_id),
      clinicName: item.clinic_name,
      clinicAddress: item.address ?? undefined,
      normalizedServiceId: serviceId,
      serviceName,
      price,
      currency: "KZT",
      category: "Медицинские услуги",
      updatedAt: item.valid_from ?? new Date().toISOString(),
      validFrom: item.valid_from ?? new Date().toISOString(),
      officialSource: item.official_source,
      verified: item.verified,
      onlineBooking: item.online_booking,
      rating: item.rating ?? undefined,
      reviewCount: item.review_count ?? undefined,
      distance: item.distance ?? undefined,
    };
    activity.store.togglePriceAlert(alertItem);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={cn(
        "group overflow-visible rounded-[26px] bg-white shadow-[0_18px_60px_-52px_rgba(15,42,30,.45)] ring-1 ring-[#e3ebe6] transition-all hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-58px_rgba(15,42,30,.55)]",
        isBest && "ring-green-200"
      )}
    >
      <div className="grid gap-0 lg:grid-cols-[260px_1fr_250px]">
        <Link href={`/clinic/${item.clinic_id}`} className="relative min-h-[190px] overflow-hidden bg-[#eef8ef]">
          {item.photo_url ? (
            <Image src={item.photo_url} alt={item.clinic_name} fill sizes="260px" className="object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
          ) : (
            <div className="flex h-full min-h-[190px] items-center justify-center text-4xl font-bold text-green-700">
              {item.clinic_name.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/18 via-transparent to-transparent" />
          {isBest && (
            <div className="absolute left-3 top-3">
              <Badge variant="green" className="gap-1 rounded-full shadow-sm">
                <TrendingDown className="h-3.5 w-3.5" />
                Лучшая цена
              </Badge>
            </div>
          )}
        </Link>

        <div className="min-w-0 p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {item.trust_score && <TrustScore score={item.trust_score} compact />}
            {item.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Проверено
              </span>
            )}
            {item.online_booking && (
              <span className="rounded-full bg-[#f4f8f5] px-2.5 py-1 text-xs font-semibold text-[#10251f]">
                Онлайн-запись
              </span>
            )}
          </div>

          <div className="mb-2 flex justify-end lg:-mt-12">
            <ClinicSourceMenu
              website={item.website}
              sourceUrl={item.source_url}
              twoGisUrl={item.two_gis_url}
              phone={item.phone}
            />
          </div>

          <Link href={`/clinic/${item.clinic_id}`} className="line-clamp-1 text-xl font-bold text-[#10251f] transition-colors hover:text-green-700">
            {item.clinic_name}
          </Link>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
            {item.rating && (
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <strong className="text-[#10251f]">{item.rating}</strong>
                {item.review_count ? ` (${item.review_count})` : null}
              </span>
            )}
            {item.address && (
              <span className="inline-flex max-w-full items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0 text-green-700" />
                <span className="truncate">{item.address}</span>
              </span>
            )}
            {item.working_hours && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4 text-green-700" />
                {item.working_hours}
              </span>
            )}
            {item.distance && (
              <span className="inline-flex items-center gap-1">
                <Navigation className="h-4 w-4 text-green-700" />
                {item.distance} км
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(item.badges ?? []).slice(0, 3).map((badge) => (
              <span key={badge} className="rounded-full bg-[#f4f8f5] px-2.5 py-1 text-xs font-medium text-slate-600">
                {badge}
              </span>
            ))}
            {stale && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                Цена могла измениться
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            {item.valid_from && (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" />
                Обновлено: {formatRelativeDate(item.valid_from)}
              </span>
            )}
            {item.source_url && (
              <a href={item.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-green-700 hover:text-green-800">
                <ExternalLink className="h-3.5 w-3.5" />
                Источник
              </a>
            )}
            <button type="button" onClick={() => setShowHistory(true)} className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-[#10251f]">
              <History className="h-3.5 w-3.5" />
              История
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-[#edf3ef] p-5 lg:border-l lg:border-t-0">
          <div className="lg:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">актуальная цена</p>
            <p className={cn("mt-1 text-3xl font-bold", isBest ? "text-green-600" : "text-[#10251f]")}>
              {price !== null ? formatPrice(price) : "—"}
            </p>
            {isBest && <p className="mt-1 text-xs font-semibold text-green-700">выгоднее средней цены</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Button asChild className="rounded-2xl">
              <Link href={`/clinic/${item.clinic_id}`}>Посмотреть клинику</Link>
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="outline" className="rounded-2xl">
                <a href={routeUrl} target="_blank" rel="noreferrer">
                  <Navigation className="h-4 w-4" />
                </a>
              </Button>
              <Button
                variant={isSubscribed ? "default" : "outline"}
                className={cn(
                  "rounded-2xl transition-all duration-300",
                  isSubscribed && "bg-green-600 hover:bg-green-700 text-white border-transparent"
                )}
                onClick={addAlert}
                disabled={price === null}
                aria-label={isSubscribed ? "Вы подписаны на изменение цены" : "Следить за ценой"}
              >
                <Bell className={cn("h-4 w-4 transition-transform duration-300", isSubscribed && "fill-white rotate-12")} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showHistory && (
          <PriceHistoryModal
            clinicId={String(item.clinic_id)}
            serviceId={serviceId}
            clinicName={item.clinic_name}
            onClose={() => setShowHistory(false)}
          />
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default function ServicePricePage() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const router = useRouter();
  const [priceFilters, setPriceFilters] = useState<Partial<SearchFilters>>({ sortBy: "price_asc" });

  const { data: pricesData, isLoading: pricesLoading } = useQuery({
    queryKey: ["service-prices", serviceId, priceFilters],
    queryFn: () => searchPricesByService(serviceId, priceFilters),
    enabled: !!serviceId,
  });

  const { data: service } = useQuery({
    queryKey: ["service", serviceId],
    queryFn: () => getService(serviceId),
    enabled: !!serviceId,
  });

  const prices = pricesData?.items ?? [];
  const numericPrices = prices.map((item) => parsePrice(item.price)).filter((value): value is number => value !== null);
  const minPrice = numericPrices.length > 0 ? Math.min(...numericPrices) : null;
  const maxPrice = numericPrices.length > 0 ? Math.max(...numericPrices) : null;
  const avgPrice = numericPrices.length > 0 ? Math.round(numericPrices.reduce((sum, price) => sum + price, 0) / numericPrices.length) : null;
  const serviceName = service?.standard_name ?? "Медицинская услуга";

  return (
    <div className="bg-[#fbfdfb]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <button onClick={() => router.back()} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-[#10251f]">
          <ArrowLeft className="h-4 w-4" />
          Назад
        </button>

        <div className="mb-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-green-50 via-white to-white p-5 shadow-[0_24px_70px_-55px_rgba(15,42,30,.45)] ring-1 ring-[#eaf3ed] sm:p-6">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_440px]">
            <div>
              <Badge variant="green" className="mb-4 rounded-full">Price Analytics</Badge>
              <h1 className="text-3xl font-bold tracking-tight text-[#10251f] sm:text-4xl">{serviceName}</h1>
              {service?.category && <p className="mt-1 text-sm text-slate-500">{service.category}</p>}
              {!pricesLoading && prices.length > 0 && (
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Минимальная цена", value: minPrice, icon: TrendingDown, color: "text-green-600" },
                    { label: "Средняя цена", value: avgPrice, icon: null, color: "text-[#10251f]" },
                    { label: "Максимальная цена", value: maxPrice, icon: TrendingUp, color: "text-red-500" },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="mb-1 text-xs text-slate-500">{label}</p>
                      <div className={`flex items-center gap-1.5 text-xl font-bold ${color}`}>
                        {Icon && <Icon className="h-4 w-4" />}
                        {value != null ? formatPrice(value) : "—"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="relative min-h-[230px] overflow-hidden rounded-[26px] bg-[#eef8ef]">
              <Image
                src="/images/price-analytics-hero.png"
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#eef8ef]/90 to-transparent" />
            </div>
          </div>
        </div>

        <PriceControls
          filters={priceFilters}
          onChange={(updates) => setPriceFilters((current) => ({ ...current, ...updates }))}
          onReset={() => setPriceFilters({ sortBy: "price_asc" })}
        />

        <div>
          <h2 className="mb-4 text-lg font-semibold text-[#10251f]">
            Цены в клиниках{prices.length > 0 ? ` (${prices.length})` : ""}
          </h2>
          {pricesLoading ? (
            <ResultsSkeleton count={4} />
          ) : prices.length === 0 ? (
            <div className="rounded-[24px] border border-[#e3ebe6] bg-white p-8 text-center text-slate-500">
              По выбранным фильтрам цен не найдено
            </div>
          ) : (
            <div className="space-y-4">
              {prices.map((item, index) => {
                const price = parsePrice(item.price);
                const isBest = price !== null && price === minPrice;
                return (
                  <PriceClinicRow
                    key={item.clinic_id}
                    item={item}
                    isBest={isBest}
                    index={index}
                    serviceId={serviceId}
                    serviceName={serviceName}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
