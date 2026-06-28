"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, useCallback, useTransition } from "react";
import type { SearchFilters, AggregatedSearchResult } from "@/types";
import { searchServices } from "@/lib/api/endpoints";

export function useSearch(initialFilters: SearchFilters = {}) {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [isPending, startTransition] = useTransition();

  const updateFilters = useCallback((updates: Partial<SearchFilters>) => {
    startTransition(() => setFilters((f) => ({ ...f, ...updates })));
  }, []);

  const resetFilters = useCallback(() => {
    startTransition(() => setFilters({}));
  }, []);

  const query = useQuery({
    queryKey: ["search", filters],
    queryFn: () => searchServices(filters),
    placeholderData: (prev) => prev,
  });

  const { isPending: _qPending, ...queryRest } = query;
  return { filters, updateFilters, resetFilters, isPending, ...queryRest };
}
