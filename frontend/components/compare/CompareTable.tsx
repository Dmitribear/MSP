"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, GitCompare, Plus, Star, TrendingDown, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCompare } from "@/lib/hooks/useCompare";
import { formatPrice } from "@/lib/utils";
import { MOCK_PRICES } from "@/lib/mock-data";

const ROWS = [
  { label: "Клиника", key: "clinicName" },
  { label: "Услуга", key: "serviceName" },
  { label: "Категория", key: "category" },
  { label: "Онлайн запись", key: "onlineBooking" },
  { label: "Расстояние", key: "distance" },
  { label: "Рейтинг", key: "rating" },
] as const;

export function CompareTable() {
  const { items, toggle, remove, clear } = useCompare();

  const addDemo = () => {
    MOCK_PRICES.slice(0, 3).forEach((item) => toggle(item));
  };

  if (items.length === 0) {
    return (
      <div className="grid items-center gap-8 rounded-[30px] bg-white p-6 shadow-[0_24px_80px_-62px_rgba(15,42,30,.55)] ring-1 ring-[#e7f0ea] lg:grid-cols-[1fr_420px] lg:p-8">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            <GitCompare className="h-3.5 w-3.5" />
            Сравнение клиник
          </div>
          <h2 className="max-w-xl text-3xl font-bold tracking-tight text-[#10251f]">
            Выберите клиники и сравните цену, рейтинг и удобство
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Добавляйте предложения из поиска через иконку сравнения. Здесь появится понятная таблица: лучшая цена, расстояние,
            рейтинг, онлайн-запись и быстрый переход в карточку клиники.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="rounded-full px-5">
              <Link href="/search">
                Найти клиники <Plus className="h-4 w-4" />
              </Link>
            </Button>
            <Button type="button" variant="outline" className="rounded-full px-5" onClick={addDemo}>
              Показать демо-сравнение
            </Button>
          </div>
        </div>
        <div className="relative min-h-[260px] overflow-hidden rounded-[28px] bg-[#f2faf3]">
          <Image
            src="/images/price-analytics-hero.png"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 420px"
            className="object-contain p-5"
          />
        </div>
      </div>
    );
  }

  const minPrice = Math.min(...items.map((item) => item.price));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-[24px] bg-white p-4 shadow-[0_18px_60px_-52px_rgba(15,42,30,.45)] ring-1 ring-[#e7f0ea] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#10251f]">{items.length} из 4 клиник в сравнении</p>
          <p className="mt-1 text-xs text-slate-500">Лучшая цена подсвечена автоматически.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link href="/search">
              <Plus className="h-3.5 w-3.5" />
              Добавить
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={clear} className="gap-1 rounded-full text-xs">
            <X className="h-3 w-3" />
            Очистить
          </Button>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 scrollbar-thin">
        <div
          className="grid min-w-[760px] gap-3"
          style={{ gridTemplateColumns: `180px repeat(${items.length}, minmax(190px, 1fr))` }}
        >
          <div />
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative rounded-[24px] bg-white p-4 text-center shadow-[0_18px_60px_-52px_rgba(15,42,30,.45)] ring-1 ${
                item.price === minPrice ? "ring-green-200" : "ring-[#e7f0ea]"
              }`}
            >
              {item.price === minPrice && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <Badge variant="green" className="gap-1 whitespace-nowrap rounded-full text-xs shadow-sm">
                    <TrendingDown className="h-3 w-3" /> Лучшая цена
                  </Badge>
                </div>
              )}
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="absolute right-2 top-2 rounded-full p-1.5 transition-colors hover:bg-slate-50"
                aria-label="Убрать из сравнения"
              >
                <X className="h-3.5 w-3.5 text-slate-400" />
              </button>
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-sm font-bold text-green-700">
                {item.clinicName.charAt(0)}
              </div>
              <p className="line-clamp-2 text-sm font-bold text-[#10251f]">{item.clinicName}</p>
              <div className={`mt-3 text-2xl font-bold ${item.price === minPrice ? "text-green-600" : "text-[#10251f]"}`}>
                {formatPrice(item.price)}
              </div>
            </motion.div>
          ))}

          {ROWS.map(({ label, key }) => (
            <React.Fragment key={key}>
              <div className="flex items-center rounded-2xl bg-[#f8fbf8] px-4 py-3 text-sm font-semibold text-slate-600">
                {label}
              </div>
              {items.map((item) => {
                const value = item[key];
                return (
                  <div
                    key={`${item.id}-${key}`}
                    className="flex min-h-12 items-center justify-center rounded-2xl bg-white px-4 py-3 text-center text-sm text-[#10251f] shadow-[0_12px_45px_-42px_rgba(15,42,30,.5)] ring-1 ring-[#edf3ef]"
                  >
                    {key === "onlineBooking" ? (
                      value ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-slate-300" />
                      )
                    ) : key === "distance" ? (
                      value != null ? `${value} км` : "—"
                    ) : key === "rating" ? (
                      value ? (
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {String(value)}
                        </span>
                      ) : (
                        "—"
                      )
                    ) : (
                      String(value ?? "—")
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}

          <div />
          {items.map((item) => (
            <div key={`cta-${item.id}`} className="flex items-center justify-center py-2">
              <Button size="sm" asChild className="rounded-full">
                <Link href={`/clinic/${item.clinicId}`}>Подробнее</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
