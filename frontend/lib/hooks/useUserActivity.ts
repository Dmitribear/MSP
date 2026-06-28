"use client";

import { useSyncExternalStore } from "react";
import { userActivityStore } from "@/store/userActivityStore";

export function useUserActivity() {
  const snapshot = useSyncExternalStore(
    userActivityStore.subscribe,
    userActivityStore.getSnapshot,
    userActivityStore.getSnapshot
  );

  return { ...snapshot, store: userActivityStore };
}
