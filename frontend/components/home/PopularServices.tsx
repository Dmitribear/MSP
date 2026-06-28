"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowRight, ClipboardList, FlaskConical, ShieldPlus, Stethoscope, Syringe } from "lucide-react";

const CATS = [
  { name: "Анализы", from: "от 890 ₸", icon: FlaskConical, q: "category=Лабораторные%20анализы" },
  { name: "Врачи", from: "от 3 000 ₸", icon: Stethoscope, q: "category=Консультации" },
  { name: "Диагностика", from: "от 5 500 ₸", icon: Activity, q: "category=Диагностика" },
  { name: "Процедуры", from: "от 2 000 ₸", icon: Syringe, q: "category=Физиотерапия" },
  { name: "Вакцинация", from: "от 4 000 ₸", icon: ShieldPlus, q: "q=вакцинация" },
  { name: "Чекапы", from: "от 7 000 ₸", icon: ClipboardList, q: "q=чекап" },
];

export function PopularServices() {
  return (
    <section className="py-9 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 flex items-end justify-between sm:mb-7">
          <h2 className="text-xl font-bold tracking-tight text-[#10251f] sm:text-3xl">Категории услуг</h2>
          <Link href="/search" className="flex items-center gap-1.5 text-xs font-semibold text-green-700 sm:text-sm">
            Все <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-7">
          {CATS.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
                className="w-[88px] shrink-0 snap-start sm:w-auto"
              >
                <Link
                  href={`/search?${cat.q}`}
                  className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-[20px] bg-white p-3 text-center shadow-[0_16px_45px_-38px_rgba(15,42,30,.55)] ring-1 ring-[#e8f0eb] transition-all hover:-translate-y-0.5 hover:ring-green-200 sm:min-h-[138px] sm:items-start sm:justify-between sm:p-5 sm:text-left"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-700 transition-colors group-hover:bg-green-600 group-hover:text-white sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold leading-tight text-[#10251f] sm:text-sm">{cat.name}</span>
                    <span className="mt-1 hidden text-xs text-slate-500 sm:block">{cat.from}</span>
                  </span>
                </Link>
              </motion.div>
            );
          })}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.28 }}
            className="w-[88px] shrink-0 snap-start sm:w-auto"
          >
            <Link
              href="/search"
              className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-[20px] bg-[#fbfdfb] p-3 text-center ring-1 ring-dashed ring-[#dce8e1] transition-all hover:bg-green-50 hover:ring-green-200 sm:min-h-[138px] sm:p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#10251f] shadow-sm transition-colors group-hover:bg-green-600 group-hover:text-white">
                <ArrowRight className="h-5 w-5" />
              </span>
              <span className="text-xs font-medium text-slate-600">Все</span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
