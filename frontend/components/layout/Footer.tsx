import Link from "next/link";
import { HeartPulse, Mail, Send } from "lucide-react";

const groups = [
  {
    title: "Navigation",
    links: [
      { label: "Главная", href: "/" },
      { label: "Поиск", href: "/search" },
      { label: "Карта", href: "/map" },
      { label: "Сравнение", href: "/compare" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Анализы", href: "/search?category=Лабораторные анализы" },
      { label: "Врачи", href: "/search?category=Консультации" },
      { label: "Диагностика", href: "/search?category=Диагностика" },
      { label: "Процедуры", href: "/search?category=Физиотерапия" },
    ],
  },
  {
    title: "Clinics",
    links: [
      { label: "Invitro", href: "/clinic/c1" },
      { label: "KDL", href: "/clinic/c2" },
      { label: "Helix", href: "/clinic/c3" },
      { label: "Открыть карту", href: "/map" },
    ],
  },
  {
    title: "Cities",
    links: [
      { label: "Алматы", href: "/search?city=Алматы" },
      { label: "Астана", href: "/search?city=Астана" },
      { label: "Шымкент", href: "/search?city=Шымкент" },
      { label: "Караганда", href: "/search?city=Караганда" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "О компании", href: "/company" },
      { label: "Партнеры", href: "/partners" },
      { label: "Поддержка", href: "/support" },
      { label: "Правовая информация", href: "/legal" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#edf1ee] bg-[#f7faf8]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_2fr]">
          <div>
            <Link href="/" className="mb-3 inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm ring-1 ring-green-100">
                <HeartPulse className="h-5 w-5" />
              </span>
              <span className="font-semibold text-[#10251f]">
                MedServicePrice<span className="text-green-600">.kz</span>
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-6 text-slate-500">
              Сравнение цен на медицинские услуги, проверенные клиники и умные рекомендации по выгоде, расстоянию и надежности.
            </p>
            <form className="mt-5 flex max-w-sm rounded-2xl border border-[#dfe9e3] bg-white p-1 shadow-sm">
              <label className="sr-only" htmlFor="footer-email">Email</label>
              <input
                id="footer-email"
                type="email"
                placeholder="Email для обновлений"
                className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              />
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
                aria-label="Подписаться на новости"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {groups.map((group) => (
              <div key={group.title}>
                <h4 className="mb-3 text-xs font-semibold text-[#10251f]">{group.title}</h4>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link href={link.href} className="text-xs text-slate-500 transition-colors hover:text-green-700">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-[#e2e9e5] pt-5 text-xs text-slate-500 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <a href="mailto:hello@medserviceprice.kz" className="inline-flex items-center gap-1.5 hover:text-green-700">
              <Mail className="h-3.5 w-3.5" />
              hello@medserviceprice.kz
            </a>
            <a href="tel:+77271234567" className="hover:text-green-700">+7 (727) 123-45-67</a>
            <a href="https://instagram.com/medserviceprice" target="_blank" rel="noreferrer" className="hover:text-green-700">
              Instagram
            </a>
            <a href="https://t.me/medserviceprice" target="_blank" rel="noreferrer" className="hover:text-green-700">
              Telegram
            </a>
          </div>
          <p>© {new Date().getFullYear()} MedServicePrice.kz. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}
