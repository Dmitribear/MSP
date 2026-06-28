"use client";

import { motion } from "framer-motion";
import { ClipboardCheck, Building2, PiggyBank, ShieldCheck } from "lucide-react";

const FEATURES = [
  { icon: ClipboardCheck, title: "Актуальные цены", sub: "Ежедневное обновление информации" },
  { icon: Building2, title: "Более 500 клиник", sub: "Частные и государственные медицинские центры" },
  { icon: PiggyBank, title: "Экономия времени и денег", sub: "Сравнивайте и выбирайте лучшее предложение" },
  { icon: ShieldCheck, title: "Надёжная информация", sub: "Данные берутся только из официальных источников" },
];

export function StatsSection() {
  return (
    <section className="pb-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border bg-muted/30 p-5 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title}
                  initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.06 }}
                  className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950/40">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{f.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground leading-snug">{f.sub}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
