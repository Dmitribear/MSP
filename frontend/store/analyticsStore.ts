import { MOCK_CLINICS, MOCK_PRICES, MOCK_SERVICES } from "@/lib/mock-data";

export const analyticsStore = {
  popularSearches: ["Общий анализ крови", "МРТ головного мозга", "Кардиолог", "УЗИ брюшной полости"],
  trendingServices: MOCK_SERVICES.slice(0, 6).map((service, index) => ({
    name: service.standardName,
    change: [18, 12, 9, 7, 6, 4][index],
  })),
  priceChanges: MOCK_PRICES.slice(0, 5).map((price, index) => ({
    service: price.serviceName,
    clinic: price.clinicName,
    change: [-21, -8, 0, 12, -5][index],
    price: price.price,
  })),
  mostComparedClinics: MOCK_CLINICS.slice(0, 4).map((clinic, index) => ({
    clinic,
    count: [428, 391, 302, 244][index],
  })),
  mostSavedClinics: MOCK_CLINICS.slice().sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 4),
};
