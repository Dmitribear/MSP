"use client";

import type { ServicePrice } from "@/types";

const STORAGE_KEY = "msp_compare";

type Listener = () => void;
const listeners = new Set<Listener>();

function load(): ServicePrice[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function save(items: ServicePrice[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function notify() {
  listeners.forEach((l) => l());
}

export const compareStore = {
  getItems: (): ServicePrice[] => load(),

  add: (item: ServicePrice) => {
    const items = load();
    if (items.length >= 4) return;
    if (!items.find((i) => i.id === item.id)) {
      save([...items, item]);
      notify();
    }
  },

  remove: (id: string) => {
    save(load().filter((i) => i.id !== id));
    notify();
  },

  toggle: (item: ServicePrice) => {
    const items = load();
    if (items.find((i) => i.id === item.id)) {
      compareStore.remove(item.id);
    } else {
      compareStore.add(item);
    }
  },

  has: (id: string) => load().some((i) => i.id === id),

  clear: () => {
    save([]);
    notify();
  },

  subscribe: (listener: Listener) => {
    listeners.add(listener);
    // Also listen to storage events for cross-tab sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) { listener(); }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  },
};
