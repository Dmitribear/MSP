"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, MapPinned, Navigation, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrustScore } from "@/components/trust/TrustScore";
import { getSmartRecommendation } from "@/lib/recommendation";
import { userActivityStore } from "@/store/userActivityStore";
import { useUserActivity } from "@/lib/hooks/useUserActivity";
import { cn } from "@/lib/utils";

function clinicWord(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "клиника";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "клиники";
  return "клиник";
}

export function SmartRecommendationPanel({ query, city }: { query?: string; city?: string }) {
  const recommendation = getSmartRecommendation(query, city);
  const activity = useUserActivity();

  if (!recommendation) return null;

  const isSubscribed = activity.subscriptions.some(
    (s) =>
      s.serviceId === recommendation.price.normalizedServiceId &&
      s.clinicId === recommendation.price.clinicId
  );

  const routeUrl = `https://2gis.kz/search/${encodeURIComponent(
    `${recommendation.clinic.name}, ${recommendation.clinic.address}`
  )}`;

  const metrics = [
    { label: "Средняя цена", value: `${recommendation.averagePrice.toLocaleString("ru-RU")} ₸` },
    { label: "Лучшая цена", value: `${recommendation.price.price.toLocaleString("ru-RU")} ₸` },
    { label: "Можно сэкономить", value: `${recommendation.savings.toLocaleString("ru-RU")} ₸` },
    { label: "Trust Index", value: `${recommendation.trustScore}%` },
  ];
  const clinicCountLabel = `${recommendation.clinicCount.toLocaleString("ru-RU")} ${clinicWord(
    recommendation.clinicCount
  )}`;

  return (
    <section className="mb-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#eef9ef] via-white to-[#f7fbf8] p-4 shadow-[0_30px_90px_-68px_rgba(15,42,30,.65)] ring-1 ring-[#eaf3ed] sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-green-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Поиск завершен
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">Мы нашли для вас</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#10251f] sm:text-5xl">
                {clinicCountLabel}
              </h2>
            </div>
            <TrustScore score={recommendation.trustScore} />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {metrics.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/90 p-3 shadow-[0_16px_45px_-38px_rgba(15,42,30,.5)]">
                <p className="text-[11px] leading-4 text-slate-500">{item.label}</p>
                <p className="mt-1 text-lg font-bold text-[#10251f]">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 overflow-hidden rounded-[24px] bg-white/95 shadow-[0_18px_60px_-50px_rgba(15,42,30,.5)]">
            <div className="grid gap-0 md:grid-cols-[128px_1fr_auto] md:items-center">
              <div className="relative min-h-[110px] bg-[#eef8ef]">
                <Image
                  src={recommendation.clinic.photoUrl ?? recommendation.clinic.gallery?.[0] ?? "/images/clinic-trust-object.png"}
                  alt={recommendation.clinic.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Лучшая рекомендация для вас
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold text-[#10251f]">{recommendation.clinic.name}</h3>
                  <TrustScore score={recommendation.trustScore} compact />
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPinned className="h-3.5 w-3.5 text-green-600" />
                  {recommendation.clinic.address}
                </p>
              </div>
              <div className="px-4 pb-4 md:p-4 md:text-right">
                <p className="text-2xl font-bold text-[#10251f]">
                  {recommendation.price.price.toLocaleString("ru-RU")} ₸
                </p>
                <p className="mt-1 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                  Экономия {recommendation.savings.toLocaleString("ru-RU")} ₸
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {recommendation.reasons.slice(0, 6).map((reason) => (
              <div key={reason} className="flex items-start gap-2 rounded-2xl bg-white/78 px-3 py-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <span>{reason}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild className="rounded-full px-5">
              <Link href={`/clinic/${recommendation.clinic.id}`}>
                Посмотреть клинику <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-5">
              <a href={routeUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="h-4 w-4" /> Маршрут
              </a>
            </Button>
            <Button
              type="button"
              variant={isSubscribed ? "default" : "outline"}
              className={cn(
                "rounded-full px-5 transition-all duration-300",
                isSubscribed && "bg-green-600 hover:bg-green-700 text-white border-transparent"
              )}
              onClick={() => activity.store.togglePriceAlert(recommendation.price)}
            >
              <Bell className={cn("h-4 w-4 transition-transform duration-300", isSubscribed && "fill-white rotate-12")} />{" "}
              {isSubscribed ? "Вы подписаны" : "Следить за ценой"}
            </Button>
          </div>
        </div>

        <div className="relative min-h-[260px] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#f2faf3] via-white to-[#ecf7ef] lg:-m-4 lg:ml-0 lg:min-h-full lg:rounded-l-none lg:rounded-r-[30px]">
          <Image
            src="/images/clinic-trust-object.png"
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 430px"
            className="object-contain object-center p-6 sm:p-8 lg:p-10"
          />
          <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#f4fbf5] via-[#f4fbf5]/78 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/70 to-transparent lg:hidden" />
        </div>
      </div>
    </section>
  );
}
