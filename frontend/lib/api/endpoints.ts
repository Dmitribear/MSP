import { api } from "./client";
import {
  CATEGORY_VISUALS,
  CATEGORIES as MOCK_CATEGORIES,
  MOCK_CLINICS,
  MOCK_PRICES,
  MOCK_SERVICES,
  SERVICE_VISUALS,
} from "@/lib/mock-data";
import type {
  AggregatedSearchResult,
  AggregatedService,
  Clinic,
  PriceHistory,
  PriceRowOut,
  PricesPageResult,
  PriceSubscription,
  SearchFilters,
  ServicePrice,
} from "@/types";

interface BackendClinicProfile {
  id: string;
  name: string;
  city: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  working_hours: string | null;
  photo_url: string | null;
  rating: number | null;
  review_count: number | null;
  two_gis_url: string | null;
}

interface BackendClinicPage {
  items: BackendClinicProfile[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

const clinicProfileCache = new Map<string, BackendClinicProfile[]>();

function buildQuery(params: Record<string, unknown>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") q.set(key, String(value));
  }
  const query = q.toString();
  return query ? `?${query}` : "";
}

function normalizeText(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[ё]/g, "е")
    .replace(/[().,/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function queryMatchesHaystack(haystack: string, normalizedQuery: string, exactTarget?: string): boolean {
  if (haystack.includes(normalizedQuery)) return true;
  if (exactTarget && exactTarget && normalizedQuery.includes(exactTarget)) return true;

  const tokens = normalizedQuery
    .split(" ")
    .filter((token) => token.length > 1 && !["для", "при", "без"].includes(token));

  if (tokens.length === 0) return false;
  if (tokens.every((token) => haystack.includes(token))) return true;
  return tokens.length === 1 && tokens[0].length >= 3 && haystack.includes(tokens[0]);
}

function serviceMatchesQuery(serviceId: string, query?: string): boolean {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return true;

  const service = MOCK_SERVICES.find((item) => item.id === serviceId);
  const prices = MOCK_PRICES.filter((item) => item.normalizedServiceId === serviceId);
  const haystack = [
    service?.standardName,
    service?.category,
    ...(service?.synonyms ?? []),
    ...prices.map((item) => item.serviceName),
    ...prices.map((item) => item.clinicName),
  ]
    .map(normalizeText)
    .join(" ");

  return queryMatchesHaystack(haystack, normalizedQuery, normalizeText(service?.standardName));
}

function getMockClinic(clinicId: string) {
  return MOCK_CLINICS.find((clinic) => clinic.id === clinicId);
}

function priceUpdatedAt(price: ServicePrice) {
  return new Date(price.updatedAt ?? price.validFrom ?? 0).getTime();
}

function clinicIsFresh(clinic: Clinic | undefined, price: ServicePrice) {
  const timestamp = new Date(price.validFrom ?? clinic?.lastUpdated ?? 0).getTime();
  if (!timestamp) return false;
  return Date.now() - timestamp <= 30 * 24 * 60 * 60 * 1000;
}

function build2GisUrl(clinic: Clinic | undefined, fallbackName?: string, fallbackCity?: string | null, fallbackAddress?: string | null) {
  if (clinic?.twoGisUrl) return clinic.twoGisUrl;
  const query = [clinic?.name ?? fallbackName, clinic?.address ?? fallbackAddress, clinic?.city ?? fallbackCity]
    .filter(Boolean)
    .join(", ");
  return query ? `https://2gis.kz/search/${encodeURIComponent(query)}` : null;
}

async function getBackendClinicProfiles(city?: string | null) {
  const key = city || "__all__";
  if (clinicProfileCache.has(key)) return clinicProfileCache.get(key) ?? [];

  try {
    const data = await api.get<BackendClinicPage>(`/api/v1/clinics${buildQuery({ size: 100, city: city || undefined })}`);
    clinicProfileCache.set(key, data.items ?? []);
    return data.items ?? [];
  } catch {
    clinicProfileCache.set(key, []);
    return [];
  }
}

function compactName(value: string | null | undefined) {
  return normalizeText(value).replace(/\([^)]*\)/g, "").trim();
}

function findBackendClinicProfile(row: PriceRowOut, profiles: BackendClinicProfile[]) {
  const rowName = compactName(row.clinic_name);
  const rowCity = normalizeText(row.city);

  return profiles.find((profile) => {
    const profileName = compactName(profile.name);
    const profileCity = normalizeText(profile.city);
    const cityMatches = !rowCity || !profileCity || rowCity === profileCity;
    return cityMatches && (profileName.includes(rowName) || rowName.includes(profileName));
  });
}

function mergeBackendClinicProfiles(result: PricesPageResult, profiles: BackendClinicProfile[]): PricesPageResult {
  if (profiles.length === 0) return result;

  return {
    ...result,
    items: result.items.map((row) => {
      const profile = findBackendClinicProfile(row, profiles);
      if (!profile) return row;

      return {
        ...row,
        address: profile.address ?? row.address,
        phone: profile.phone ?? row.phone,
        website: profile.website ?? row.website,
        working_hours: profile.working_hours ?? row.working_hours,
        photo_url: profile.photo_url ?? row.photo_url,
        two_gis_url: profile.two_gis_url ?? row.two_gis_url,
        rating: profile.rating ?? row.rating,
        review_count: profile.review_count ?? row.review_count,
      };
    }),
  };
}

function matchesFilters(price: ServicePrice, filters: Partial<SearchFilters>) {
  const service = MOCK_SERVICES.find((item) => item.id === price.normalizedServiceId);
  const clinic = getMockClinic(price.clinicId);

  if (filters.query && !serviceMatchesQuery(price.normalizedServiceId, filters.query)) return false;
  if (filters.category && price.category !== filters.category && service?.category !== filters.category) return false;
  if (filters.city && clinic?.city !== filters.city) return false;
  if (filters.minPrice && price.price < filters.minPrice) return false;
  if (filters.maxPrice && price.price > filters.maxPrice) return false;
  if (filters.onlineBooking && !price.onlineBooking) return false;
  if (filters.ratingMin && Number(clinic?.rating ?? price.rating ?? 0) < filters.ratingMin) return false;
  if (filters.officialSource && !(price.officialSource || clinic?.officialSource)) return false;
  if (filters.verifiedOnly && !(price.verified || clinic?.verified)) return false;
  if (filters.openNow && !clinic?.isOpen) return false;
  if (filters.freshOnly && !clinicIsFresh(clinic, price)) return false;

  return true;
}

function sortPrices(rows: ServicePrice[], sortBy: SearchFilters["sortBy"]) {
  return [...rows].sort((a, b) => {
    const clinicA = getMockClinic(a.clinicId);
    const clinicB = getMockClinic(b.clinicId);
    if (sortBy === "price_desc") return b.price - a.price;
    if (sortBy === "rating") return Number(clinicB?.rating ?? b.rating ?? 0) - Number(clinicA?.rating ?? a.rating ?? 0);
    if (sortBy === "distance") return Number(clinicA?.distance ?? a.distance ?? 999) - Number(clinicB?.distance ?? b.distance ?? 999);
    if (sortBy === "updated") return priceUpdatedAt(b) - priceUpdatedAt(a);
    return a.price - b.price;
  });
}

function mockSearchServices(filters: SearchFilters, page = 1, pageSize = 20): AggregatedSearchResult {
  const filteredPrices = MOCK_PRICES.filter((price) => matchesFilters(price, filters));

  const grouped = new Map<string, ServicePrice[]>();
  for (const price of filteredPrices) {
    const rows = grouped.get(price.normalizedServiceId) ?? [];
    rows.push(price);
    grouped.set(price.normalizedServiceId, rows);
  }

  let items: AggregatedService[] = Array.from(grouped.entries()).map(([serviceId, rows]) => {
    const service = MOCK_SERVICES.find((item) => item.id === serviceId);
    const prices = rows.map((row) => row.price);
    const bestRow = sortPrices(rows, "price_asc")[0];
    const bestClinic = getMockClinic(bestRow.clinicId);
    const clinics = rows.map((row) => getMockClinic(row.clinicId)).filter(Boolean) as Clinic[];
    const ratings = clinics.map((clinic) => clinic.rating ?? 0).filter((rating) => rating > 0);
    const trustScores = clinics.map((clinic) => clinic.trustScore ?? 0).filter((score) => score > 0);
    const distances = rows
      .map((row) => row.distance ?? getMockClinic(row.clinicId)?.distance ?? 0)
      .filter((distance) => distance > 0);

    return {
      service_id: serviceId,
      standard_name: service?.standardName ?? rows[0]?.serviceName ?? "Медицинская услуга",
      category: service?.category ?? rows[0]?.category ?? null,
      subcategory: null,
      min_price: Math.min(...prices),
      max_price: Math.max(...prices),
      clinic_count: new Set(rows.map((row) => row.clinicId)).size,
      image_url: bestClinic?.photoUrl ?? bestClinic?.gallery?.[0] ?? SERVICE_VISUALS[serviceId] ?? CATEGORY_VISUALS[service?.category ?? ""] ?? null,
      best_clinic_id: bestClinic?.id ?? null,
      best_clinic_name: bestClinic?.name ?? bestRow.clinicName ?? null,
      best_clinic_address: bestClinic?.address ?? bestRow.clinicAddress ?? null,
      best_clinic_photo_url: bestClinic?.photoUrl ?? bestClinic?.gallery?.[0] ?? null,
      trust_score: trustScores.length ? Math.round(trustScores.reduce((sum, score) => sum + score, 0) / trustScores.length) : null,
      avg_rating: ratings.length ? Number((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)) : null,
      min_distance: distances.length ? Math.min(...distances) : null,
      updated_at: new Date(Math.max(...rows.map(priceUpdatedAt))).toISOString(),
      online_booking_count: rows.filter((row) => row.onlineBooking).length,
      official_source_count: rows.filter((row) => row.officialSource).length,
      score: 1,
    };
  });

  if (filters.sortBy === "price_desc") {
    items = items.sort((a, b) => Number(b.min_price ?? 0) - Number(a.min_price ?? 0));
  } else if (filters.sortBy === "rating") {
    items = items.sort((a, b) => Number(b.avg_rating ?? 0) - Number(a.avg_rating ?? 0));
  } else if (filters.sortBy === "distance") {
    items = items.sort((a, b) => Number(a.min_distance ?? 999) - Number(b.min_distance ?? 999));
  } else if (filters.sortBy === "updated") {
    items = items.sort((a, b) => new Date(b.updated_at ?? 0).getTime() - new Date(a.updated_at ?? 0).getTime());
  } else {
    items = items.sort((a, b) => Number(a.min_price ?? 0) - Number(b.min_price ?? 0));
  }

  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page,
    page_size: pageSize,
  };
}

function mockPricesByService(serviceId: string, filters: Partial<SearchFilters> = {}): PricesPageResult {
  let rows = MOCK_PRICES.filter((price) => price.normalizedServiceId === serviceId);
  if (rows.length === 0) rows = MOCK_PRICES.filter((price) => price.normalizedServiceId === "s1");

  const items: PriceRowOut[] = sortPrices(
    rows.filter((price) => matchesFilters(price, filters)),
    filters.sortBy ?? "price_asc"
  ).map((price) => {
    const clinic = getMockClinic(price.clinicId);
    return {
      clinic_id: price.clinicId,
      clinic_name: price.clinicName,
      city: clinic?.city ?? null,
      address: clinic?.address ?? price.clinicAddress ?? null,
      slug: null,
      phone: clinic?.phone ?? null,
      website: clinic?.website ?? null,
      working_hours: clinic?.workingHours?.mon ?? null,
      photo_url: clinic?.photoUrl ?? clinic?.gallery?.[0] ?? null,
      two_gis_url: build2GisUrl(clinic, price.clinicName, clinic?.city ?? null, price.clinicAddress ?? null),
      price: price.price,
      valid_from: price.validFrom,
      source_url: clinic?.website ?? null,
      rating: clinic?.rating ?? price.rating ?? null,
      review_count: clinic?.reviewCount ?? price.reviewCount ?? null,
      trust_score: clinic?.trustScore ?? null,
      distance: clinic?.distance ?? price.distance ?? null,
      online_booking: price.onlineBooking ?? false,
      official_source: price.officialSource ?? clinic?.officialSource ?? false,
      verified: price.verified ?? clinic?.verified ?? false,
      badges: clinic?.badges ?? [],
    };
  });

  return {
    items,
    total: items.length,
    page: 1,
    size: items.length,
    pages: 1,
  };
}

export async function searchServices(filters: SearchFilters, page = 1, pageSize = 20) {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return mockSearchServices(filters, page, pageSize);
}

export async function searchPricesByService(serviceId: string, filters: Partial<SearchFilters> = {}) {
  const [result, profiles] = await Promise.all([
    new Promise<PricesPageResult>((resolve) => {
      setTimeout(() => resolve(mockPricesByService(serviceId, filters)), 90);
    }),
    getBackendClinicProfiles(filters.city),
  ]);

  return mergeBackendClinicProfiles(result, profiles);
}

export async function getCategories() {
  await new Promise((resolve) => setTimeout(resolve, 60));
  return MOCK_CATEGORIES.map((category) => category.name);
}

export const autocomplete = (q: string) =>
  api.get<{ items: Array<{ id: string; name: string; category: string }> }>(
    `/api/v1/search/autocomplete${buildQuery({ q })}`
  );

export const getClinics = async (city?: string) => {
  const clinics = city ? MOCK_CLINICS.filter((clinic) => clinic.city === city) : MOCK_CLINICS;
  await new Promise((resolve) => setTimeout(resolve, 80));
  return clinics;
};

export const getClinic = async (id: string) => {
  const clinic = MOCK_CLINICS.find((item) => item.id === id);
  if (!clinic) throw new Error("Клиника не найдена");
  await new Promise((resolve) => setTimeout(resolve, 80));
  return clinic;
};

export const getClinicServices = async (clinicId: string) => {
  await new Promise((resolve) => setTimeout(resolve, 80));
  return MOCK_PRICES.filter((price) => price.clinicId === clinicId);
};

export const getServices = async (category?: string) => {
  await new Promise((resolve) => setTimeout(resolve, 60));
  return MOCK_SERVICES.filter((service) => !category || service.category === category);
};

export async function getService(id: string) {
  try {
    return await api.get<import("@/types").NormalizedServiceRead>(`/api/v1/services/${id}`);
  } catch {
    const service = MOCK_SERVICES.find((item) => item.id === id) ?? MOCK_SERVICES[0];
    return {
      id: service.id,
      standard_name: service.standardName,
      category: service.category,
      subcategory: null,
      description: null,
      created_at: "",
      updated_at: "",
    };
  }
}

export const getPriceHistory = (clinicId: string, serviceId: string) =>
  api.get<PriceHistory[]>(
    `/api/v1/prices/history${buildQuery({ clinic_id: clinicId, service_id: serviceId })}`
  );

export const subscribe = (data: {
  userEmail: string;
  normalizedServiceId: string;
  clinicId?: string;
  targetPrice?: number;
}) =>
  api.post<PriceSubscription>("/api/v1/subscriptions/", {
    user_email: data.userEmail,
    normalized_service_id: data.normalizedServiceId,
    clinic_id: data.clinicId,
    target_price: data.targetPrice,
  });

export const unsubscribe = (subscriptionId: string) =>
  api.delete(`/api/v1/subscriptions/${subscriptionId}`);

export const getSubscriptions = (userEmail: string) =>
  api.get<PriceSubscription[]>(
    `/api/v1/subscriptions${buildQuery({ user_email: userEmail })}`
  );
