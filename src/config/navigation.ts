import {
  LayoutDashboard,
  UploadCloud,
  ScanLine,
  GitMerge,
  TrendingUp,
  Building2,
  BarChart3,
  Sparkles,
  Archive,
  Bell,
  type LucideIcon,
} from "lucide-react";

export type NavSection = "Обзор" | "Обработка" | "Аналитика" | "Управление";

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  section: NavSection;
  sub: string;
  badge?: string;
}

export const NAV_SECTIONS: NavSection[] = [
  "Обзор",
  "Обработка",
  "Аналитика",
  "Управление",
];

export const NAV_ITEMS: NavItem[] = [
  { path: "/", label: "Дашборд", icon: LayoutDashboard, section: "Обзор", sub: "Сводка по сети партнёрских клиник" },
  { path: "/upload", label: "Загрузка файлов", icon: UploadCloud, section: "Обработка", sub: "Центр загрузки прайс-листов" },
  { path: "/extraction", label: "Извлечение данных", icon: ScanLine, section: "Обработка", sub: "Автоматическое извлечение услуг и цен" },
  { path: "/normalization", label: "Нормализация услуг", icon: GitMerge, section: "Обработка", sub: "Единый эталонный каталог услуг" },
  { path: "/price-changes", label: "Изменения цен", icon: TrendingUp, section: "Аналитика", sub: "Сравнение версий прайс-листов", badge: "47" },
  { path: "/analytics", label: "Аналитика", icon: BarChart3, section: "Аналитика", sub: "Тренды цен и активность клиник" },
  { path: "/insights", label: "AI-инсайты", icon: Sparkles, section: "Аналитика", sub: "Автоматические выводы и рекомендации" },
  { path: "/clinics", label: "Клиники", icon: Building2, section: "Управление", sub: "Справочник партнёрских клиник" },
  { path: "/archive", label: "Архив", icon: Archive, section: "Управление", sub: "История версий и аудит" },
  { path: "/notifications", label: "Уведомления", icon: Bell, section: "Управление", sub: "Оповещения системы", badge: "3" },
];

export function findNavItem(pathname: string): NavItem {
  const exact = NAV_ITEMS.find((item) => item.path === pathname);
  if (exact) return exact;
  const nested = NAV_ITEMS.find(
    (item) => item.path !== "/" && pathname.startsWith(item.path)
  );
  return nested ?? NAV_ITEMS[0];
}
