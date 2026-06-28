"use client";

import { useQuery } from "@tanstack/react-query";
import { MOCK_CLINICS, MOCK_PRICES, MOCK_PRICE_HISTORY } from "@/lib/mock-data";
import type { Clinic } from "@/types";

export function useClinic(id: string) {
  return useQuery({
    queryKey: ["clinic", id],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      const clinic = MOCK_CLINICS.find((c) => c.id === id);
      if (!clinic) throw new Error("Клиника не найдена");
      return clinic;
    },
    enabled: !!id,
  });
}

export function useClinicServices(clinicId: string) {
  return useQuery({
    queryKey: ["clinic-services", clinicId],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 400));
      return MOCK_PRICES.filter((p) => p.clinicId === clinicId);
    },
    enabled: !!clinicId,
  });
}

export function usePriceHistory(clinicId: string, serviceId: string) {
  return useQuery({
    queryKey: ["price-history", clinicId, serviceId],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_PRICE_HISTORY;
    },
    enabled: !!clinicId && !!serviceId,
  });
}

export function useClinics(city?: string) {
  return useQuery({
    queryKey: ["clinics", city],
    queryFn: async (): Promise<Clinic[]> => {
      await new Promise((resolve) => setTimeout(resolve, 160));
      let clinics = [...MOCK_CLINICS];
      if (city) clinics = clinics.filter((clinic) => clinic.city === city);
      return clinics.sort((a, b) => Number(b.trustScore ?? 0) - Number(a.trustScore ?? 0));
    },
  });
}
