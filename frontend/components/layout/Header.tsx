"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  GitCompare,
  HeartPulse,
  LayoutDashboard,
  MapPin,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useUserActivity } from "@/lib/hooks/useUserActivity";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/search", label: "Клиники" },
  { href: "/map", label: "Карта" },
];

const CITY_STORAGE_KEY = "msp:selected-city";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [city, setCity] = useState(CITIES[0]?.name ?? "Алматы");
  const activity = useUserActivity();
  const hasUnread = activity.notifications.some((n) => !n.read);

  useEffect(() => {
    const saved = window.localStorage.getItem(CITY_STORAGE_KEY);
    if (saved) setCity(saved);
  }, []);

  const selectCity = (nextCity: string) => {
    setCity(nextCity);
    setCityOpen(false);
    window.localStorage.setItem(CITY_STORAGE_KEY, nextCity);
    window.dispatchEvent(new CustomEvent("msp:city-change", { detail: { city: nextCity } }));
  };

  const activeFor = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-[80] w-full border-b border-[#edf1ee] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1536px] items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-green-600 bg-white text-green-600 transition-colors group-hover:bg-green-50">
            <HeartPulse className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <div className="text-[18px] font-bold tracking-tight text-[#0d2b22]">
              MedServicePrice<span className="text-green-600">.kz</span>
            </div>
            <div className="hidden text-[12px] text-slate-500 lg:block">
              Сравнение цен на медицинские услуги
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {NAV.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              className={cn(
                "rounded-full px-4 py-2 text-[14px] font-medium text-[#111827] transition-colors hover:bg-slate-50 hover:text-green-700",
                activeFor(href) && "bg-green-50 text-green-700"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setCityOpen((value) => !value)}
              className="flex h-11 items-center gap-1.5 rounded-full border border-[#e6ece8] bg-white px-3 text-sm font-medium text-[#17231f] transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 xl:px-4"
              aria-expanded={cityOpen}
              aria-label="Выбрать город"
            >
              <MapPin className="h-4 w-4 text-green-600" />
              {city}
              <ChevronDown className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", cityOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {cityOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-[calc(100%+10px)] z-[120] w-64 overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_28px_80px_-45px_rgba(15,42,30,.45)] ring-1 ring-[#e4eee8]"
                >
                  <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Город</div>
                  <div className="max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                  {CITIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectCity(item.name)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-green-50",
                        city === item.name && "bg-green-50"
                      )}
                    >
                      <span>
                        <span className="block text-sm font-semibold text-[#10251f]">{item.name}</span>
                        <span className="text-xs text-slate-500">{item.clinicCount} клиник</span>
                      </span>
                      {city === item.name && <span className="h-2 w-2 rounded-full bg-green-600" />}
                    </button>
                  ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/compare"
            className="hidden h-11 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-[#17231f] transition-colors hover:bg-slate-50 md:flex"
          >
            <GitCompare className="h-4 w-4" />
            Сравнение
          </Link>

          <div className="relative hidden sm:block">
            <Button
              size="sm"
              className="relative h-11 rounded-full px-4 text-sm xl:px-5"
              type="button"
              onClick={() => setProfileOpen((value) => !value)}
              aria-expanded={profileOpen}
            >
              <UserRound className="h-4 w-4" />
              Профиль
              {hasUnread && (
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
              )}
            </Button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-[calc(100%+10px)] z-[120] w-64 overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_28px_80px_-45px_rgba(15,42,30,.45)] ring-1 ring-[#e4eee8]"
                >
                  {[
                    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
                    { href: "/compare", label: "Сравнение клиник", icon: GitCompare },
                    { href: "/search", label: "Найти клинику", icon: Search },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setProfileOpen(false)}
                        className="relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-[#10251f] transition-colors hover:bg-green-50"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
                          <Icon className="h-4 w-4" />
                        </span>
                        {item.label}
                        {item.href === "/dashboard" && hasUnread && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label="Открыть меню"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#edf1ee] bg-white lg:hidden"
          >
            <nav className="flex flex-col gap-1 p-4">
              {NAV.map(({ href, label }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-green-50"
                >
                  {label}
                </Link>
              ))}

              <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-3">
                {CITIES.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCity(item.name)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-left text-sm",
                      city === item.name && "border-green-500 bg-green-50 text-green-700"
                    )}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="mt-2 flex gap-2">
                <Button className="flex-1" size="sm" asChild>
                  <Link href="/compare" onClick={() => setMobileOpen(false)}>Сравнение</Link>
                </Button>
                <Button className="relative flex-1" size="sm" variant="outline" asChild>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    Dashboard
                    {hasUnread && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                    )}
                  </Link>
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
