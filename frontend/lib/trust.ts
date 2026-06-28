import type { Clinic, ServicePrice } from "@/types";

export interface TrustBreakdown {
  score: number;
  parts: Array<{ label: string; value: number; max: number }>;
  badges: string[];
}

function recencyScore(date?: string): number {
  if (!date) return 0;
  const days = Math.max(0, (Date.now() - new Date(date).getTime()) / 86_400_000);
  if (days <= 1) return 25;
  if (days <= 7) return 18;
  if (days <= 30) return 10;
  return 4;
}

export function calculateClinicTrust(clinic: Clinic, prices: ServicePrice[] = []): TrustBreakdown {
  const freshestPrice = prices
    .filter((price) => price.clinicId === clinic.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];

  const priceFreshness = recencyScore(freshestPrice?.updatedAt ?? clinic.lastUpdated);
  const officialSource = clinic.officialSource ? 20 : prices.some((price) => price.clinicId === clinic.id && price.officialSource) ? 16 : 6;
  const reviewQuality = Math.min(20, Math.round(((clinic.rating ?? 0) / 5) * 14 + Math.min(clinic.reviewCount ?? 0, 500) / 500 * 6));
  const updateFrequency = clinic.updateFrequency === "daily" ? 15 : clinic.updateFrequency === "weekly" ? 10 : 5;
  const completeness = [clinic.phone, clinic.website, clinic.address, clinic.workingHours, clinic.categories?.length].filter(Boolean).length >= 5 ? 10 : 6;
  const verification = clinic.verified ? 10 : 4;

  const score = Math.min(
    100,
    priceFreshness + officialSource + reviewQuality + updateFrequency + completeness + verification
  );

  return {
    score,
    badges: [
      clinic.verified ? "Проверенная клиника" : "Требует проверки",
      officialSource >= 16 ? "Официальный источник" : "Источник уточняется",
      priceFreshness >= 18 ? "Цена свежая" : "Цена могла измениться",
      reviewQuality >= 16 ? "Высокий рейтинг" : "Мало отзывов",
    ],
    parts: [
      { label: "Свежесть цены", value: priceFreshness, max: 25 },
      { label: "Официальный источник", value: officialSource, max: 20 },
      { label: "Отзывы", value: reviewQuality, max: 20 },
      { label: "Частота обновлений", value: updateFrequency, max: 15 },
      { label: "Заполненность", value: completeness, max: 10 },
      { label: "Верификация", value: verification, max: 10 },
    ],
  };
}

export function trustTone(score: number) {
  if (score >= 90) return "text-green-700 bg-green-50 border-green-100";
  if (score >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-100";
  if (score >= 70) return "text-amber-700 bg-amber-50 border-amber-100";
  return "text-slate-700 bg-slate-50 border-slate-100";
}
