"use client";

import { ExternalLink, Globe2, Info, MapPinned, Phone } from "lucide-react";

interface SourceLink {
  label: string;
  href: string;
  icon: "site" | "source" | "map" | "phone";
}

function cleanPhone(value: string) {
  return value.replace(/[^\d+]/g, "");
}

function iconFor(type: SourceLink["icon"]) {
  if (type === "site") return <Globe2 className="h-3.5 w-3.5" />;
  if (type === "map") return <MapPinned className="h-3.5 w-3.5" />;
  if (type === "phone") return <Phone className="h-3.5 w-3.5" />;
  return <ExternalLink className="h-3.5 w-3.5" />;
}

export function ClinicSourceMenu({
  website,
  sourceUrl,
  twoGisUrl,
  phone,
  className = "",
}: {
  website?: string | null;
  sourceUrl?: string | null;
  twoGisUrl?: string | null;
  phone?: string | null;
  className?: string;
}) {
  const links: SourceLink[] = [];

  if (website) links.push({ label: "Официальный сайт", href: website, icon: "site" });
  if (sourceUrl && sourceUrl !== website) links.push({ label: "Источник цены", href: sourceUrl, icon: "source" });
  if (twoGisUrl) links.push({ label: "Карточка 2ГИС", href: twoGisUrl, icon: "map" });
  if (phone) links.push({ label: "Позвонить", href: `tel:${cleanPhone(phone)}`, icon: "phone" });

  if (links.length === 0) return null;

  return (
    <details className={`group/source relative z-40 inline-block ${className}`}>
      <summary
        className="inline-flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-full border border-[#dbe8df] bg-white text-slate-600 shadow-[0_12px_30px_-24px_rgba(15,42,30,.55)] transition hover:border-green-200 hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 [&::-webkit-details-marker]:hidden"
        aria-label="Источники данных клиники"
      >
        <Info className="h-4 w-4" />
      </summary>

      <div className="absolute right-0 top-[calc(100%+8px)] z-[10000] min-w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#dfe9e3] bg-white p-1.5 text-sm shadow-[0_24px_70px_-36px_rgba(15,42,30,.5)]">
        <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Источники
        </div>
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel={link.href.startsWith("http") ? "noreferrer" : undefined}
            className="flex items-center gap-2 rounded-xl px-3 py-2 font-medium text-[#10251f] transition hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            <span className="text-green-700">{iconFor(link.icon)}</span>
            {link.label}
          </a>
        ))}
      </div>
    </details>
  );
}
