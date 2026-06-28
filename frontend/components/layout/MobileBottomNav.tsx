"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Map, Search, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserActivity } from "@/lib/hooks/useUserActivity";

const ITEMS = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/search", label: "Поиск", icon: Search },
  { href: "/map", label: "Карта", icon: Map },
  { href: "/compare", label: "Сравнить", icon: Heart },
  { href: "/dashboard", label: "Профиль", icon: UserRound },
];
export function MobileBottomNav() {
  const pathname = usePathname();
  const activity = useUserActivity();
  const hasUnread = activity.notifications.some((n) => !n.read);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e8eee9] bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-16px_40px_-30px_rgba(15,42,30,.35)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5 gap-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-medium text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500",
                active && "bg-green-50 text-green-700"
              )}
            >
              <div className="relative">
                <Icon className="h-4 w-4" />
                {item.href === "/dashboard" && hasUnread && (
                  <span className="absolute -right-1 -top-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                )}
              </div>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
