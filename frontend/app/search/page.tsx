"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Clock3, MapPin, Phone, Search, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import { ClinicSourceMenu } from "@/components/clinic/ClinicSourceMenu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchFilters } from "@/components/search/SearchFilters";
import { ServiceCard } from "@/components/search/ServiceCard";
import { ResultsSkeleton } from "@/components/search/ResultsSkeleton";
import { EmptyState } from "@/components/search/EmptyState";
import { ErrorState } from "@/components/search/ErrorState";
import { SmartRecommendationPanel } from "@/components/search/SmartRecommendationPanel";
import { PremiumSearchOverlay } from "@/components/search/PremiumSearchOverlay";
import { TrustScore } from "@/components/trust/TrustScore";
import { useSearch } from "@/lib/hooks/useSearch";
import { searchPricesByService } from "@/lib/api/endpoints";
import { formatPrice } from "@/lib/utils";
import { analyticsStore } from "@/store/analyticsStore";
import { userActivityStore } from "@/store/userActivityStore";
import type { PriceRowOut } from "@/types";

function ClinicResultCard({ item, index }: { item: PriceRowOut; index: number }) {
  const price = Number(item.price);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.035 }}
      className="group overflow-visible rounded-[26px] bg-white shadow-[0_18px_60px_-54px_rgba(15,42,30,.45)] ring-1 ring-[#e3ebe6] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-58px_rgba(15,42,30,.55)]"
    >
      <div className="grid gap-0 sm:grid-cols-[190px_1fr] lg:grid-cols-[210px_1fr_auto]">
        <Link href={`/clinic/${item.clinic_id}`} className="relative min-h-[170px] overflow-hidden bg-[#eef8ef]">
          {item.photo_url ? (
            <Image
              src={item.photo_url}
              alt={item.clinic_name}
              fill
              sizes="(max-width: 640px) 100vw, 210px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
            />
          ) : (
            <Image
              src="/images/clinic-trust-object.png"
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 210px"
              className="object-contain p-7"
            />
          )}
        </Link>

        <div className="min-w-0 p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {item.verified && <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">Проверена</span>}
            {item.official_source && <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">Официальная цена</span>}
            {item.trust_score && <TrustScore score={item.trust_score} compact />}
          </div>

          <div className="mb-2 flex justify-end sm:-mt-10">
            <ClinicSourceMenu
              website={item.website}
              sourceUrl={item.source_url}
              twoGisUrl={item.two_gis_url}
              phone={item.phone}
            />
          </div>

          <Link href={`/clinic/${item.clinic_id}`} className="text-xl font-bold text-[#10251f] transition-colors hover:text-green-700">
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
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0 text-green-700" />
                <span className="truncate">{item.address}{item.city ? `, ${item.city}` : ""}</span>
              </span>
            )}
            {item.phone && (
              <a href={`tel:${item.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 font-medium hover:text-green-700">
                <Phone className="h-4 w-4 text-green-700" />
                {item.phone}
              </a>
            )}
            {item.working_hours && (
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-4 w-4 text-green-700" />
                {item.working_hours}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-[#edf3ef] p-5 sm:col-span-2 lg:col-span-1 lg:min-w-[190px] lg:border-l lg:border-t-0 lg:text-right">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">цена</p>
            <p className="mt-1 text-2xl font-bold text-[#10251f]">{Number.isFinite(price) ? formatPrice(price) : "—"}</p>
          </div>
          <Button asChild className="rounded-full">
            <Link href={`/clinic/${item.clinic_id}`}>Посмотреть</Link>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const initialMaxPrice = searchParams.get("maxPrice");
  const initialMinPrice = searchParams.get("minPrice");
  const initialRating = searchParams.get("ratingMin");

  const { filters, updateFilters, resetFilters, data, isLoading, isError, refetch, isFetching } =
    useSearch({
      query: searchParams.get("q") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      minPrice: initialMinPrice ? Number(initialMinPrice) : undefined,
      maxPrice: initialMaxPrice ? Number(initialMaxPrice) : undefined,
      ratingMin: initialRating ? Number(initialRating) : undefined,
      onlineBooking: searchParams.get("onlineBooking") === "true" || undefined,
      officialSource: searchParams.get("officialSource") === "true" || undefined,
      verifiedOnly: searchParams.get("verifiedOnly") === "true" || undefined,
      openNow: searchParams.get("openNow") === "true" || undefined,
      freshOnly: searchParams.get("freshOnly") === "true" || undefined,
      sortBy: "price_asc",
    });

  useEffect(() => {
    updateFilters({
      query: searchParams.get("q") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      minPrice: initialMinPrice ? Number(initialMinPrice) : undefined,
      maxPrice: initialMaxPrice ? Number(initialMaxPrice) : undefined,
      ratingMin: initialRating ? Number(initialRating) : undefined,
    });
  }, []);

  const items = data?.items ?? [];
  const showSmartRecommendation = !isLoading && !isError && (data?.total ?? 0) > 0;
  const primaryService = items.length === 1 && filters.query ? items[0] : null;
  const clinicResultsQuery = useQuery({
    queryKey: ["search-clinic-results", primaryService?.service_id, filters],
    queryFn: () => searchPricesByService(primaryService!.service_id, filters),
    enabled: Boolean(primaryService?.service_id),
    staleTime: 60 * 1000,
  });
  const clinicRows = clinicResultsQuery.data?.items ?? [];
  const prices = items
    .map((item) => parseFloat(String(item.min_price ?? 0)))
    .filter((price) => price > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  const searchHistory = userActivityStore.getPopularHistory();
  const suggestions = Array.from(
    new Set([
      ...analyticsStore.popularSearches,
      ...searchHistory,
      ...(filters.query ? [`${filters.query} в Алматы`, `${filters.query} рядом`] : []),
    ])
  ).slice(0, 7);

  let bestMarked = false;

  const chooseSuggestion = (value: string) => {
    const clean = value.replace(" в Алматы", "").replace(" рядом", "");
    userActivityStore.addHistory(clean);
    updateFilters({ query: clean });
    setInputFocused(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
      <div className="sticky top-[72px] z-[900] isolate -mx-4 mb-5 border-b border-[#edf1ee] bg-white/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0">
        <div className="flex gap-3">
          <div className="relative max-w-2xl flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.query ?? ""}
              onChange={(event) => updateFilters({ query: event.target.value })}
              onFocus={() => setInputFocused(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  userActivityStore.addHistory(filters.query ?? "");
                  setInputFocused(false);
                }
                if (event.key === "Escape") setInputFocused(false);
              }}
              placeholder="Поиск услуг, клиник..."
              className="h-12 rounded-2xl border-[#dfe9e3] bg-white pl-9 shadow-[0_12px_35px_-30px_rgba(15,42,30,.4)]"
              aria-label="Поиск услуг и клиник"
            />

            {inputFocused && (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[10000] max-h-80 overflow-y-auto rounded-2xl bg-white p-2 shadow-[0_28px_80px_-36px_rgba(15,42,30,.55)] ring-1 ring-[#dfe9e3]">
                <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {filters.query ? "Suggestions" : "Popular & History"}
                </div>
                {suggestions.map((item, index) => (
                  <button
                    key={`${item}-${index}`}
                    type="button"
                    onMouseDown={() => chooseSuggestion(item)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#17231f] transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                  >
                    {index < 2 ? (
                      <Clock3 className="h-4 w-4 text-slate-400" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-green-600" />
                    )}
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            variant="outline"
            className="h-12 gap-2 rounded-2xl sm:hidden"
            onClick={() => setFiltersOpen((value) => !value)}
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Фильтры
          </Button>
        </div>
      </div>

      <PremiumSearchOverlay show={isLoading || (isFetching && !!filters.query)} />
      {showSmartRecommendation && <SmartRecommendationPanel query={filters.query} city={filters.city} />}

      <div className={`relative z-0 flex gap-6 lg:gap-8 ${filtersOpen ? "max-sm:flex-col" : ""}`}>
        <aside
          className={`
            max-h-[calc(100vh-6rem)] shrink-0 overflow-y-auto scrollbar-thin
            sm:sticky sm:top-24 sm:block sm:w-60 sm:self-start lg:w-64
            ${filtersOpen ? "block w-full" : "hidden sm:block"}
          `}
        >
          <SearchFilters filters={filters} onChange={updateFilters} onReset={resetFilters} />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between">
            <div>
              {isLoading ? (
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {primaryService && clinicResultsQuery.data
                    ? `${clinicRows.length} ${clinicRows.length === 1 ? "клиника" : "клиник"}`
                    : `${data?.total ?? 0} ${(data?.total ?? 0) === 1 ? "результат" : "результатов"}`}
                  {filters.query && ` по запросу «${filters.query}»`}
                </p>
              )}
            </div>
            {isFetching && !isLoading && (
              <div className="h-1 w-24 overflow-hidden rounded-full bg-green-200">
                <div className="h-full w-1/2 animate-shimmer bg-green-600" />
              </div>
            )}
          </div>

          {isLoading ? (
            <ResultsSkeleton count={5} />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : items.length === 0 ? (
            <EmptyState query={filters.query} onReset={resetFilters} onSelectQuery={(query) => updateFilters({ query })} />
          ) : primaryService && clinicResultsQuery.isLoading ? (
            <ResultsSkeleton count={3} />
          ) : primaryService && clinicRows.length > 0 ? (
            <motion.div
              key={`clinics-${primaryService.service_id}-${JSON.stringify(filters)}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <div className="mb-3 rounded-[22px] bg-[#f4faf5] px-4 py-3 text-sm text-slate-600 ring-1 ring-[#e3ebe6]">
                Показываем клиники, где есть услуга: <strong className="text-[#10251f]">{primaryService.standard_name}</strong>
              </div>
              {clinicRows.map((item, index) => (
                <ClinicResultCard key={`${item.clinic_id}-${item.price}`} item={item} index={index} />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={JSON.stringify(filters)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              {items.map((item, index) => {
                const itemPrice = parseFloat(String(item.min_price ?? 0));
                const isBest = !bestMarked && minPrice !== null && itemPrice === minPrice;
                if (isBest) bestMarked = true;
                return <ServiceCard key={item.service_id} item={item} isBestPrice={isBest} index={index} />;
              })}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
