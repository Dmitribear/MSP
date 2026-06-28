import { MOCK_CLINICS, MOCK_PRICES, MOCK_SERVICES } from "@/lib/mock-data";
import { calculateClinicTrust } from "@/lib/trust";
import type { Clinic, ServicePrice } from "@/types";

export interface SmartRecommendation {
  clinic: Clinic;
  price: ServicePrice;
  trustScore: number;
  clinicCount: number;
  serviceCount: number;
  averagePrice: number;
  savings: number;
  reasons: string[];
}

function normalize(value: string | null | undefined) {
  return (value ?? "")
    .toLowerCase()
    .replace(/[ё]/g, "е")
    .replace(/[().,/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function queryMatchesHaystack(haystack: string, queryText: string, exactTarget?: string) {
  if (haystack.includes(queryText)) return true;
  if (exactTarget && queryText.includes(exactTarget)) return true;

  const tokens = queryText
    .split(" ")
    .filter((token) => token.length > 1 && !["для", "при", "без"].includes(token));

  if (tokens.length === 0) return false;
  if (tokens.every((token) => haystack.includes(token))) return true;
  return tokens.length === 1 && tokens[0].length >= 3 && haystack.includes(tokens[0]);
}

function matchesQuery(price: ServicePrice, query?: string) {
  if (!query?.trim()) return price.normalizedServiceId === "s1";
  const queryText = normalize(query);
  const service = MOCK_SERVICES.find((item) => item.id === price.normalizedServiceId);
  const haystack = normalize([
    price.serviceName,
    price.clinicName,
    service?.standardName,
    service?.category,
    ...(service?.synonyms ?? []),
  ].filter(Boolean).join(" "));
  return queryMatchesHaystack(haystack, queryText, normalize(service?.standardName));
}

export function getSmartRecommendation(query?: string, city?: string): SmartRecommendation | null {
  const rows = MOCK_PRICES.filter((price) => {
    const clinic = MOCK_CLINICS.find((item) => item.id === price.clinicId);
    return matchesQuery(price, query) && (!city || clinic?.city === city);
  });
  if (rows.length === 0) return null;

  const clinicCount = new Set(rows.map((row) => row.clinicId)).size;
  const serviceCount = new Set(rows.map((row) => row.normalizedServiceId)).size;
  const averagePrice = Math.round(rows.reduce((sum, row) => sum + row.price, 0) / rows.length);
  const minPrice = Math.min(...rows.map((row) => row.price));

  const ranked = rows
    .map((price) => {
      const clinic = MOCK_CLINICS.find((item) => item.id === price.clinicId)!;
      const trust = calculateClinicTrust(clinic, MOCK_PRICES).score;
      const priceScore = Math.max(0, 35 - ((price.price - minPrice) / averagePrice) * 30);
      const ratingScore = ((price.rating ?? clinic.rating ?? 0) / 5) * 20;
      const distanceScore = Math.max(0, 15 - (price.distance ?? clinic.distance ?? 5) * 2);
      const freshnessScore = price.priceFreshness === "today" ? 15 : price.priceFreshness === "week" ? 9 : 3;
      const sourceScore = price.officialSource ? 10 : 3;
      return { price, clinic, trust, score: priceScore + ratingScore + distanceScore + freshnessScore + sourceScore + trust / 10 };
    })
    .sort((a, b) => b.score - a.score);

  const winner = ranked[0];
  const savings = Math.max(0, averagePrice - winner.price.price);
  const reasons = [
    savings > 0 ? `дешевле средней цены на ${savings.toLocaleString("ru-RU")} ₸` : "цена близка к средней по рынку",
    (winner.price.distance ?? winner.clinic.distance ?? 0) <= 3 ? "рядом с вами" : "есть удобный маршрут",
    (winner.price.rating ?? winner.clinic.rating ?? 0) >= 4.6 ? "высокий рейтинг пациентов" : "стабильные отзывы пациентов",
    winner.price.priceFreshness === "today" ? "цена обновлена сегодня" : "цена недавно проверена",
    winner.price.officialSource ? "официальный источник цены" : "цена отмечена как требующая проверки",
    `Clinic Trust Index ${winner.trust}%`,
  ];

  return {
    clinic: winner.clinic,
    price: winner.price,
    trustScore: winner.trust,
    clinicCount,
    serviceCount,
    averagePrice,
    savings,
    reasons,
  };
}
