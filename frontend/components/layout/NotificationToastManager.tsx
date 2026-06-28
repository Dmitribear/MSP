"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import { useUserActivity } from "@/lib/hooks/useUserActivity";

export function NotificationToastManager() {
  const activity = useUserActivity();
  const [toast, setToast] = useState<{ id: string; title: string; body: string } | null>(null);
  const prevNotificationIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    const previousIds = prevNotificationIds.current;

    if (previousIds.size > 0) {
      const latest = activity.notifications.find((notification) => !previousIds.has(notification.id));

      if (latest) {
        setToast({
          id: latest.id,
          title: latest.title,
          body: latest.body,
        });
      }
    }

    prevNotificationIds.current = new Set(activity.notifications.map((notification) => notification.id));
  }, [activity.notifications]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9, x: 20 }}
          animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
          exit={{ opacity: 0, y: -10, scale: 0.95, x: 10 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed right-4 top-20 z-[9999] flex w-full max-w-sm gap-3 overflow-hidden rounded-[22px] border border-green-100 bg-white p-4 shadow-[0_28px_60px_-15px_rgba(22,101,52,0.25)] ring-1 ring-[#e4eee8] sm:right-6"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
            <Bell className="h-5 w-5 animate-bounce" />
          </div>
          <div className="flex-1 pr-4">
            <h4 className="text-sm font-bold text-[#10251f]">{toast.title}</h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{toast.body}</p>
          </div>
          <button
            onClick={() => setToast(null)}
            className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
