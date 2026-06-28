"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceTable } from "@/components/clinic/ServiceTable";
import { PriceHistoryChart } from "@/components/clinic/PriceHistoryChart";
import { TrustScore } from "@/components/trust/TrustScore";
import { useClinic, useClinicServices, usePriceHistory } from "@/lib/hooks/useClinic";
import { useUserActivity } from "@/lib/hooks/useUserActivity";
import { calculateClinicTrust } from "@/lib/trust";
import { MOCK_PRICES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { ServicePrice } from "@/types";

const DAYS_RU: Record<string, string> = {
  mon: "Пн",
  tue: "Вт",
  wed: "Ср",
  thu: "Чт",
  fri: "Пт",
  sat: "Сб",
  sun: "Вс",
};

function routeUrl(name: string, address?: string, city?: string) {
  return `https://2gis.kz/search/${encodeURIComponent([name, address, city].filter(Boolean).join(", "))}`;
}

export default function ClinicPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const activity = useUserActivity();
  const [selectedService, setSelectedService] = useState<ServicePrice | null>(null);

  const { data: clinic, isLoading: loadingClinic } = useClinic(id);
  const { data: services = [], isLoading: loadingServices } = useClinicServices(id);
  const primaryService = selectedService ?? services[0] ?? null;
  const isSubscribed = primaryService
    ? activity.subscriptions.some(
        (s) => s.serviceId === primaryService.normalizedServiceId && s.clinicId === primaryService.clinicId
      )
    : false;
  const { data: history = [] } = usePriceHistory(id, primaryService?.normalizedServiceId ?? "s1");

  useEffect(() => {
    if (clinic?.id) activity.store.trackView(clinic.id);
  }, [activity.store, clinic?.id]);

  const trust = useMemo(() => {
    if (!clinic) return null;
    const clinicPrices = services.length > 0 ? services : MOCK_PRICES.filter((price) => price.clinicId === clinic.id);
    return calculateClinicTrust(clinic, clinicPrices);
  }, [clinic, services]);

  if (loadingClinic) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72 rounded-[28px]" />
        <Skeleton className="h-96 rounded-[28px]" />
      </div>
    );
  }

  if (!clinic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <p className="text-slate-500">Клиника не найдена</p>
        <Button variant="outline" className="mt-4 rounded-full" onClick={() => router.back()}>
          Назад
        </Button>
      </div>
    );
  }

  const gallery = clinic.gallery?.length ? clinic.gallery : ["/images/hero-bg.png", "/images/promo.png"];
  const favorite = activity.store.isFavorite(clinic.id);
  const clinicRouteUrl = routeUrl(clinic.name, clinic.address, clinic.city);

  return (
    <div className="bg-[#fbfdfb] pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <button
          onClick={() => router.back()}
          className="mb-5 flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-[#10251f]"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к результатам
        </button>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-[28px] bg-white shadow-[0_28px_80px_-58px_rgba(15,42,30,.5)] ring-1 ring-[#edf4ee]"
            >
              <div className="grid gap-2 p-2 md:grid-cols-[1.4fr_.6fr]">
                <div className="relative min-h-[260px] overflow-hidden rounded-[22px] md:min-h-[430px]">
                  <Image src={gallery[0]} alt={clinic.name} fill sizes="(max-width: 768px) 100vw, 760px" className="object-cover" priority />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <Badge variant="green" className="rounded-full">Лучшая цена</Badge>
                    {trust && <TrustScore score={trust.score} compact />}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
                  {gallery.slice(1, 5).map((image, index) => (
                    <div key={`${image}-${index}`} className="relative min-h-[126px] overflow-hidden rounded-[18px]">
                      <Image src={image} alt="" fill sizes="260px" className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h1 className="text-3xl font-bold tracking-tight text-[#10251f]">{clinic.name}</h1>
                      {clinic.verified && <ShieldCheck className="h-5 w-5 text-green-700" aria-label="Проверенная клиника" />}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-green-700" />
                        {clinic.address}, {clinic.city}
                      </span>
                      {clinic.rating && (
                        <span className="inline-flex items-center gap-1.5">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {clinic.rating} ({clinic.reviewCount} отзывов)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={favorite ? "default" : "outline"}
                      className="rounded-full"
                      onClick={() => activity.store.toggleFavorite(clinic.id)}
                    >
                      <Heart className={cn("h-4 w-4", favorite && "fill-white")} />
                      {favorite ? "В избранном" : "Избранное"}
                    </Button>
                    <Button asChild variant="outline" className="rounded-full">
                      <a href={clinicRouteUrl} target="_blank" rel="noreferrer">
                        <Navigation className="h-4 w-4" />
                        Маршрут
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {(clinic.badges ?? trust?.badges ?? []).map((badge) => (
                    <span key={badge} className="inline-flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </motion.section>

            <Tabs defaultValue="services">
              <TabsList className="w-full justify-start overflow-x-auto rounded-2xl bg-white p-1 shadow-sm sm:w-auto">
                <TabsTrigger value="services">Услуги ({services.length})</TabsTrigger>
                <TabsTrigger value="history">История цен</TabsTrigger>
                <TabsTrigger value="about">О клинике</TabsTrigger>
              </TabsList>

              <TabsContent value="services" className="mt-4">
                <div className="rounded-[24px] border border-[#e3ebe6] bg-white p-4 sm:p-5">
                  {loadingServices ? (
                    <div className="space-y-2">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <Skeleton key={index} className="h-12 rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <ServiceTable services={services} onSelectService={setSelectedService} />
                  )}
                </div>
              </TabsContent>

              <TabsContent value="history" className="mt-4">
                <div className="rounded-[24px] border border-[#e3ebe6] bg-white p-5">
                  {primaryService ? (
                    <>
                      <div className="mb-4">
                        <p className="mb-0.5 text-xs text-slate-500">Услуга</p>
                        <p className="font-semibold text-[#10251f]">{primaryService.serviceName}</p>
                      </div>
                      <PriceHistoryChart data={history} serviceName={primaryService.serviceName} />
                    </>
                  ) : (
                    <div className="py-12 text-center text-sm text-slate-500">Выберите услугу для просмотра истории цен</div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="about" className="mt-4">
                <div className="grid gap-4 rounded-[24px] border border-[#e3ebe6] bg-white p-5 md:grid-cols-2">
                  <div>
                    <h3 className="mb-3 text-sm font-semibold text-[#10251f]">Контакты</h3>
                    <div className="space-y-2.5">
                      {clinic.phone && (
                        <a href={`tel:${clinic.phone}`} className="flex items-center gap-2.5 text-sm text-slate-600 transition-colors hover:text-green-700">
                          <Phone className="h-4 w-4 text-green-700" />
                          {clinic.phone}
                        </a>
                      )}
                      {clinic.website && (
                        <a href={clinic.website} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 text-sm text-slate-600 transition-colors hover:text-green-700">
                          <Globe className="h-4 w-4 text-green-700" />
                          {clinic.website.replace(/^https?:\/\//, "")}
                        </a>
                      )}
                      <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 text-green-700" />
                        {clinic.address}
                      </div>
                    </div>
                  </div>

                  {clinic.workingHours && (
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#10251f]">
                        <Clock className="h-4 w-4" />
                        Режим работы
                      </h3>
                      <div className="grid grid-cols-2 gap-1.5">
                        {Object.entries(clinic.workingHours).map(([day, hours]) => (
                          <div key={day} className="flex items-center justify-between rounded-xl bg-[#f8fbf8] px-3 py-2 text-xs">
                            <span className="font-medium text-slate-500">{DAYS_RU[day]}</span>
                            <span className={hours === "Выходной" ? "text-slate-500" : "font-medium text-[#10251f]"}>{hours}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[24px] bg-white p-5 shadow-[0_18px_60px_-50px_rgba(15,42,30,.5)] ring-1 ring-[#edf4ee]">
              {trust && (
                <div className="mb-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#10251f]">Clinic Trust Index</p>
                    <TrustScore score={trust.score} compact />
                  </div>
                  <div className="space-y-2">
                    {trust.parts.map((part) => (
                      <div key={part.label} className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">{part.label}</span>
                        <span className="font-semibold text-[#10251f]">{part.value}/{part.max}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Button asChild className="w-full rounded-2xl">
                  <a href={clinic.phone ? `tel:${clinic.phone}` : clinic.website ?? clinicRouteUrl}>
                    <Calendar className="h-4 w-4" />
                    Записаться онлайн
                  </a>
                </Button>
                <Button
                  variant={isSubscribed ? "default" : "outline"}
                  className={cn(
                    "w-full rounded-2xl transition-all duration-300",
                    isSubscribed && "bg-green-600 hover:bg-green-700 text-white border-transparent shadow-[0_4px_12px_rgba(22,101,52,0.2)]"
                  )}
                  disabled={!primaryService}
                  onClick={() => primaryService && activity.store.togglePriceAlert(primaryService)}
                >
                  <Bell className={cn("h-4 w-4 transition-transform duration-300", isSubscribed && "fill-white rotate-12")} />
                  {isSubscribed ? "Вы подписаны" : "Следить за ценой"}
                </Button>
              </div>
            </div>

            {primaryService && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-[24px] border border-green-100 bg-green-50/70 p-5"
              >
                <p className="mb-1 text-xs text-slate-500">Выбранная услуга</p>
                <p className="mb-2 line-clamp-2 text-sm font-semibold text-[#10251f]">{primaryService.serviceName}</p>
                <div className="text-3xl font-bold text-green-700">{primaryService.price.toLocaleString("ru-RU")} ₸</div>
                <p className="mt-1 text-xs text-slate-500">Цена обновлена сегодня</p>
              </motion.div>
            )}

            <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_16px_50px_-46px_rgba(15,42,30,.45)] ring-1 ring-[#edf4ee]">
              <div className="relative h-44 bg-green-50">
                <Image src="/images/kazakhstan-clinic-map.png" alt="" fill sizes="340px" className="object-cover" />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-[#10251f]">Как добраться</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{clinic.address}</p>
                <Button asChild variant="outline" size="sm" className="mt-3 w-full rounded-full">
                  <Link href={`/map?clinic=${clinic.id}`}>Показать на карте</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-[#e3ebe6] bg-white/95 p-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md gap-2">
          <Button asChild className="flex-1 rounded-2xl">
            <a href={clinic.phone ? `tel:${clinic.phone}` : clinicRouteUrl}>Записаться</a>
          </Button>
          <Button
            variant={isSubscribed ? "default" : "outline"}
            className={cn(
              "rounded-2xl transition-all duration-300",
              isSubscribed && "bg-green-600 hover:bg-green-700 text-white border-transparent"
            )}
            disabled={!primaryService}
            onClick={() => primaryService && activity.store.togglePriceAlert(primaryService)}
            aria-label={isSubscribed ? "Вы подписаны на изменение цены" : "Следить за ценой"}
          >
            <Bell className={cn("h-4 w-4 transition-transform duration-300", isSubscribed && "fill-white rotate-12")} />
          </Button>
        </div>
      </div>
    </div>
  );
}
