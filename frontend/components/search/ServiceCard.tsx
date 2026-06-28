"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookmarkPlus,
  Building2,
  CalendarDays,
  MapPin,
  ShieldCheck,
  Star,
  TrendingDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrustScore } from "@/components/trust/TrustScore";
import { cn, formatRelativeDate } from "@/lib/utils";
import { userActivityStore } from "@/store/userActivityStore";
import type { AggregatedService } from "@/types";

interface ServiceCardProps {
  item: AggregatedService;
  isBestPrice?: boolean;
  index?: number;
}

function formatPrice(value: string | number | null): string {
  if (value === null || value === undefined) return "—";
  const numberValue = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(numberValue)) return "—";
  return `${numberValue.toLocaleString("ru-RU")} ₸`;
}

export function ServiceCard({ item, isBestPrice, index = 0 }: ServiceCardProps) {
  const minPrice = item.min_price !== null ? parseFloat(String(item.min_price)) : null;
  const maxPrice = item.max_price !== null ? parseFloat(String(item.max_price)) : null;
  const hasRange = minPrice !== null && maxPrice !== null && maxPrice > minPrice;
  const image = item.image_url || item.best_clinic_photo_url || "/images/clinic-trust-object.png";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className={cn(
        "group overflow-hidden rounded-[26px] bg-white shadow-[0_18px_60px_-54px_rgba(15,42,30,.45)] ring-1 ring-[#e3ebe6] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-58px_rgba(15,42,30,.55)]",
        isBestPrice && "ring-green-200"
      )}
    >
      <div className="grid gap-0 sm:grid-cols-[210px_1fr]">
        <Link
          href={`/prices/${item.service_id}`}
          className="relative block min-h-[178px] overflow-hidden bg-[#f1f8f2] sm:min-h-full"
          aria-label={`Открыть цены: ${item.standard_name}`}
        >
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 210px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/18 via-transparent to-white/10" />
          {isBestPrice && (
            <div className="absolute left-3 top-3">
              <Badge variant="green" className="gap-1 rounded-full shadow-sm">
                <TrendingDown className="h-3.5 w-3.5" />
                Лучшая цена
              </Badge>
            </div>
          )}
        </Link>

        <div className="flex min-w-0 flex-col gap-5 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {item.category && (
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                    {item.category}
                  </span>
                )}
                {item.trust_score && <TrustScore score={item.trust_score} compact />}
              </div>
              <Link
                href={`/prices/${item.service_id}`}
                className="line-clamp-2 text-xl font-bold leading-tight text-[#10251f] transition-colors hover:text-green-700"
              >
                {item.standard_name}
              </Link>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f8f5] px-2.5 py-1">
                  <Building2 className="h-3.5 w-3.5 text-green-700" />
                  {item.clinic_count} клиник
                </span>
                {item.best_clinic_name && (
                  <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#f4f8f5] px-2.5 py-1">
                    <MapPin className="h-3.5 w-3.5 text-green-700" />
                    <span className="truncate">Лучшее: {item.best_clinic_name}</span>
                  </span>
                )}
                {item.avg_rating && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f8f5] px-2.5 py-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {item.avg_rating}
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0 rounded-[22px] bg-[#fbfdfb] px-4 py-3 text-left lg:min-w-[170px] lg:text-right">
              {hasRange ? (
                <>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">от</div>
                  <div className={cn("text-2xl font-bold leading-tight", isBestPrice ? "text-green-600" : "text-[#10251f]")}>
                    {formatPrice(minPrice)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">до {formatPrice(maxPrice)}</div>
                </>
              ) : (
                <>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">цена</div>
                  <div className={cn("text-2xl font-bold leading-tight", isBestPrice ? "text-green-600" : "text-[#10251f]")}>
                    {formatPrice(minPrice ?? maxPrice)}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#edf3ef] pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2 text-xs text-slate-600">
              {item.online_booking_count ? (
                <span className="rounded-full bg-green-50 px-2.5 py-1 font-semibold text-green-700">
                  Онлайн-запись: {item.online_booking_count}
                </span>
              ) : null}
              {item.official_source_count ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 font-semibold text-green-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Официальные цены
                </span>
              ) : null}
              {item.updated_at && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f8f5] px-2.5 py-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatRelativeDate(item.updated_at)}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-10 rounded-full"
                onClick={() => userActivityStore.saveComparison(item.standard_name)}
                aria-label="Сохранить сравнение"
              >
                <BookmarkPlus className="h-4 w-4" />
              </Button>
              <Button size="sm" asChild className="h-10 rounded-full px-4">
                <Link href={`/prices/${item.service_id}`}>
                  Сравнить <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
