"use client";

import { useState, useEffect, useCallback } from "react";
import { compareStore } from "@/store/compareStore";
import type { ServicePrice } from "@/types";

export function useCompare() {
  // Start with [] to match SSR, hydrate from localStorage after mount
  const [items, setItems] = useState<ServicePrice[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setItems([...compareStore.getItems()]);
  }, []);

  useEffect(() => {
    return compareStore.subscribe(() => setItems([...compareStore.getItems()]));
  }, []);

  const toggle = useCallback((item: ServicePrice) => compareStore.toggle(item), []);
  const remove = useCallback((id: string) => compareStore.remove(id), []);
  const has = useCallback((id: string) => compareStore.has(id), []);
  const clear = useCallback(() => compareStore.clear(), []);

  return { items, toggle, remove, has, clear, count: items.length };
}
