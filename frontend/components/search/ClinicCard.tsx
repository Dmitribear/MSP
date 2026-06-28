"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Star, MapPin, Clock, Calendar, GitCompare, ArrowRight, TrendingDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/lib/hooks/useCompare";
import { formatPrice, formatRelativeDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { ServicePrice } from "@/types";

interface ClinicCardProps {
  item: ServicePrice;
  isBestPrice?: boolean;
  index?: number;
}

export function ClinicCard({ item, isBestPrice, index = 0 }: ClinicCardProps) {
  const { toggle, has } = useCompare();
  const inCompare = has(item.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
    >
      <div
        className={cn(
          "group relative rounded-2xl border bg-card p-5 transition-all duration-200 hover:shadow-card-hover",
          isBestPrice && "border-green-200 dark:border-green-800",
          inCompare && "ring-2 ring-primary ring-offset-1"
        )}
      >
        {/* Best price badge */}
        {isBestPrice && (
          <div className="absolute -top-2.5 left-4">
            <Badge variant="green" className="gap-1 text-xs shadow-sm">
              <TrendingDown className="h-3 w-3" />
              Лучшая цена
            </Badge>
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          {/* Left: clinic info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {/* Logo placeholder */}
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/40 dark:to-green-900/30 flex items-center justify-center text-green-700 font-bold text-sm shrink-0 dark:text-green-400">
                {item.clinicName.charAt(0)}
              </div>
              <div className="min-w-0">
                <Link
                  href={`/clinic/${item.clinicId}`}
                  className="text-sm font-semibold hover:text-green-600 transition-colors line-clamp-1"
                >
                  {item.clinicName}
                </Link>
                {item.clinicAddress && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground truncate">{item.clinicAddress}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Service name */}
            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">{item.serviceName}</p>

            {/* Meta row */}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {item.rating && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span className="font-medium text-foreground">{item.rating}</span>
                  {item.reviewCount && <span>({item.reviewCount})</span>}
                </div>
              )}
              {item.distance !== undefined && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {item.distance} км
                </div>
              )}
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatRelativeDate(item.updatedAt)}
              </div>
              {item.onlineBooking && (
                <Badge variant="green-outline" className="text-[10px] h-4 px-1.5">
                  Онлайн запись
                </Badge>
              )}
            </div>
          </div>

          {/* Right: price */}
          <div className="flex flex-col items-end gap-3 shrink-0">
            <div className="text-right">
              <div className={cn(
                "text-xl font-bold",
                isBestPrice ? "text-green-600" : "text-foreground"
              )}>
                {formatPrice(item.price)}
              </div>
              <div className="text-xs text-muted-foreground">{item.currency}</div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => toggle(item)}
                className={cn(
                  "rounded-lg",
                  inCompare && "bg-primary/10 text-primary"
                )}
                title={inCompare ? "Убрать из сравнения" : "Добавить к сравнению"}
              >
                <GitCompare className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" asChild>
                <Link href={`/clinic/${item.clinicId}`}>
                  Подробнее <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
