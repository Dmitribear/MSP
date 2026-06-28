"use client";

import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  ChevronRight,
  Clock3,
  Heart,
  History,
  LineChart,
  Settings,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrustScore } from "@/components/trust/TrustScore";
import { useUserActivity } from "@/lib/hooks/useUserActivity";
import { calculateClinicTrust } from "@/lib/trust";
import { analyticsStore } from "@/store/analyticsStore";
import { MOCK_PRICES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-[24px] bg-white p-5 shadow-[0_18px_50px_-42px_rgba(15,42,30,.45)] ring-1 ring-[#edf4ee]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[#10251f]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const activity = useUserActivity();
  const favorites = activity.store.getFavoriteClinics();
  const recent = activity.store.getRecentlyViewedClinics();
  const suggestedAlert = activity.store.getSuggestedAlert();
  const hasUnread = activity.notifications.some((n) => !n.read);

  return (
    <div className="bg-[#fbfdfb]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-green-50 via-white to-white p-5 shadow-[0_26px_70px_-45px_rgba(22,101,52,.45)] ring-1 ring-[#eaf3ed] sm:p-6"
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_430px]">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-700 shadow-sm">
                <UserRound className="h-3.5 w-3.5" />
                Personal dashboard
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#10251f] sm:text-4xl">
                Добрый день, Данияр
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Здесь ваши избранные клиники, подписки на цены, история поиска,
                сравнения и уведомления о свежих предложениях.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild className="rounded-full">
                  <Link href="/search">Найти услугу</Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/map">Открыть карту</Link>
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              <div className="relative min-h-[230px] overflow-hidden rounded-[26px] bg-[#eef8ef]">
                <Image
                  src="/images/mobile-showcase.png"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 430px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#eef8ef]/90 to-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Избранное", value: activity.favorites.length, icon: Heart },
                { label: "Подписки", value: activity.subscriptions.length, icon: Bell },
                { label: "Сравнения", value: activity.savedComparisons.length, icon: LineChart },
                { label: "История", value: activity.history.length, icon: History },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl bg-white p-4 shadow-sm">
                    <Icon className="mb-3 h-5 w-5 text-green-700" />
                    <p className="text-2xl font-bold text-[#10251f]">{item.value}</p>
                    <p className="text-xs text-slate-500">{item.label}</p>
                  </div>
                );
              })}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
          <div className="space-y-5">
            <Panel title="Recently Viewed">
              <div className="grid gap-3 sm:grid-cols-3">
                {recent.map((clinic) => (
                  <Link key={clinic.id} href={`/clinic/${clinic.id}`} className="group rounded-2xl border border-[#e6ece8] p-4 transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 font-bold text-green-700">
                        {clinic.name.charAt(0)}
                      </div>
                      <TrustScore score={calculateClinicTrust(clinic, MOCK_PRICES).score} compact />
                    </div>
                    <p className="font-semibold text-[#10251f] line-clamp-1">{clinic.name}</p>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-1">{clinic.address}</p>
                  </Link>
                ))}
              </div>
            </Panel>

            <Panel
              title="Favorites"
              action={<Link href="/search" className="text-sm font-medium text-green-700">Добавить</Link>}
            >
              <div className="space-y-3">
                {favorites.map((clinic) => (
                  <div key={clinic.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#f8fbf8] p-4">
                    <div>
                      <p className="font-semibold text-[#10251f]">{clinic.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{clinic.address}</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-full" asChild>
                      <Link href={`/clinic/${clinic.id}`}>Открыть</Link>
                    </Button>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Price Alerts & Subscriptions">
              <div className="space-y-3">
                {activity.subscriptions.map((alert) => (
                  <div key={alert.id} className="rounded-2xl border border-green-100 bg-green-50/60 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#10251f]">{alert.serviceName}</p>
                        <p className="mt-1 text-xs text-slate-500">{alert.clinicName ?? "Любая клиника"}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-700">{alert.targetPrice.toLocaleString("ru-RU")} ₸</p>
                        <p className="text-xs text-slate-500">целевая цена</p>
                      </div>
                    </div>
                  </div>
                ))}
                {(() => {
                  const isDemoSubscribed = activity.subscriptions.some(
                    (s) =>
                      s.serviceId === suggestedAlert.normalizedServiceId &&
                      s.clinicId === suggestedAlert.clinicId
                  );
                  return (
                    <Button
                      variant={isDemoSubscribed ? "default" : "outline"}
                      className={cn(
                        "w-full rounded-2xl transition-all duration-300",
                        isDemoSubscribed && "bg-green-600 hover:bg-green-700 text-white border-transparent"
                      )}
                      onClick={() => activity.store.togglePriceAlert(suggestedAlert)}
                    >
                      <Bell className={cn("h-4 w-4", isDemoSubscribed && "fill-white")} />
                      {isDemoSubscribed ? "Удалить демо-подписку" : "Добавить демо-подписку"}
                    </Button>
                  );
                })()}
              </div>
            </Panel>
          </div>

          <div className="space-y-5">
            <Panel
              title="Notifications"
              action={
                hasUnread && (
                  <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600 ring-1 ring-inset ring-rose-500/10 animate-pulse">
                    Новые
                  </span>
                )
              }
            >
              <div className="space-y-3">
                {activity.notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => activity.store.markNotificationRead(item.id)}
                    className={`w-full rounded-2xl p-4 text-left transition-colors ${
                      item.read ? "bg-slate-50 text-slate-500" : "bg-green-50 text-[#10251f]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{item.title}</p>
                      {!item.read && <span className="h-2 w-2 rounded-full bg-green-600" />}
                    </div>
                    <p className="mt-1 text-xs leading-5">{item.body}</p>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="Analytics">
              <div className="space-y-3">
                {analyticsStore.trendingServices.slice(0, 4).map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-2xl bg-[#f8fbf8] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Star className="h-4 w-4 text-green-700" />
                      <span className="text-sm font-medium text-[#10251f]">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-green-700">+{item.change}%</span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Saved Comparisons">
              <div className="space-y-3">
                {activity.savedComparisons.map((item) => (
                  <Link key={item} href="/compare" className="flex items-center justify-between rounded-2xl border border-[#e6ece8] p-4 text-sm font-medium text-[#10251f] transition-colors hover:bg-green-50">
                    {item}
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
                <Button
                  variant="outline"
                  className="w-full rounded-2xl"
                  onClick={() => activity.store.saveComparison("ОАК: СУНКАР vs ОЛИМП")}
                >
                  Сохранить демо-сравнение
                </Button>
              </div>
            </Panel>

            <Panel title="Profile & Settings">
              <div className="space-y-2 text-sm">
                {[
                  { icon: UserRound, label: "Профиль пациента" },
                  { icon: Settings, label: "Настройки уведомлений" },
                  { icon: ShieldCheck, label: "Приватность и данные" },
                  { icon: Clock3, label: "История поиска" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button key={item.label} className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors hover:bg-green-50">
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-green-700" />
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
