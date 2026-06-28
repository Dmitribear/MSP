export interface Clinic {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  website?: string;
  email?: string;
  rating?: number;
  reviewCount?: number;
  lat?: number;
  lon?: number;
  isOpen?: boolean;
  workingHours?: WorkingHours;
  logoUrl?: string;
  photoUrl?: string;
  price?: number;
  distance?: number;
  categories?: string[];
  trustScore?: number;
  verified?: boolean;
  officialSource?: boolean;
  twoGisId?: string;
  twoGisUrl?: string;
  lastUpdated?: string;
  updateFrequency?: "daily" | "weekly" | "monthly";
  gallery?: string[];
  badges?: string[];
}

export interface WorkingHours {
  mon?: string;
  tue?: string;
  wed?: string;
  thu?: string;
  fri?: string;
  sat?: string;
  sun?: string;
}

export interface NormalizedService {
  id: string;
  standardName: string;
  category: string;
  subcategory?: string;
  synonyms?: string[];
  description?: string;
}

/** API response shape from /api/v1/services/{id} */
export interface NormalizedServiceRead {
  id: string;
  standard_name: string;
  category: string;
  subcategory: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServicePrice {
  id: string;
  clinicId: string;
  clinicName: string;
  clinicAddress?: string;
  normalizedServiceId: string;
  serviceName: string;
  price: number;
  currency: string;
  category: string;
  updatedAt: string;
  validFrom: string;
  validTo?: string;
  distance?: number;
  rating?: number;
  reviewCount?: number;
  onlineBooking?: boolean;
  lat?: number;
  lon?: number;
  officialSource?: boolean;
  verified?: boolean;
  recommendationReasons?: string[];
  savings?: number;
  distanceRank?: number;
  priceFreshness?: "today" | "week" | "stale";
}

export interface PriceHistory {
  id: string;
  price: number;
  currency: string;
  validFrom: string;
  source?: string;
}

export interface SearchFilters {
  query?: string;
  city?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  clinicId?: string;
  onlineBooking?: boolean;
  ratingMin?: number;
  officialSource?: boolean;
  verifiedOnly?: boolean;
  openNow?: boolean;
  freshOnly?: boolean;
  updatedAfter?: string;
  sortBy?: "price_asc" | "price_desc" | "distance" | "updated" | "rating";
}

export interface SearchResult {
  items: ServicePrice[];
  total: number;
  page: number;
  pageSize: number;
}

/** Aggregated search result returned by /api/v1/search/services */
export interface AggregatedService {
  service_id: string;
  standard_name: string;
  category: string | null;
  subcategory?: string | null;
  min_price: string | number | null;
  max_price: string | number | null;
  clinic_count: number;
  score: number;
  image_url?: string | null;
  best_clinic_id?: string | null;
  best_clinic_name?: string | null;
  best_clinic_address?: string | null;
  best_clinic_photo_url?: string | null;
  trust_score?: number | null;
  avg_rating?: number | null;
  min_distance?: number | null;
  updated_at?: string | null;
  online_booking_count?: number;
  official_source_count?: number;
}

export interface AggregatedSearchResult {
  items: AggregatedService[];
  total: number;
  page: number;
  page_size: number;
}

/** Per-clinic price row returned by /api/v1/search/prices/{serviceId} */
export interface PriceRowOut {
  clinic_id: string;
  clinic_name: string;
  city: string | null;
  address: string | null;
  slug: string | null;
  phone: string | null;
  website: string | null;
  working_hours: string | null;
  photo_url: string | null;
  two_gis_url?: string | null;
  price: string | number;
  valid_from: string | null;  // ISO datetime string
  source_url: string | null;
  rating?: number | null;
  review_count?: number | null;
  trust_score?: number | null;
  distance?: number | null;
  online_booking?: boolean;
  official_source?: boolean;
  verified?: boolean;
  badges?: string[];
}

export interface PricesPageResult {
  items: PriceRowOut[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface PriceSubscription {
  id: string;
  userEmail: string;
  normalizedServiceId: string;
  clinicId?: string;
  targetPrice?: number;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  subscriptionId: string;
  oldPrice: number;
  newPrice: number;
  currency: string;
  isRead: boolean;
  createdAt: string;
  clinicName?: string;
  serviceName?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  serviceCount?: number;
}

export interface City {
  id: string;
  name: string;
  clinicCount?: number;
  region?: string;
}

export interface CompareItem {
  clinicId: string;
  clinicName: string;
  services: Record<string, number | null>;
}
