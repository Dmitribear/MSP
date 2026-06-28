"use client";

import { motion } from "framer-motion";
import { GitCompare } from "lucide-react";
import { CompareTable } from "@/components/compare/CompareTable";

export default function ComparePage() {
  return (
    <div className="bg-[#fbfdfb]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-green-50 text-green-700">
              <GitCompare className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#10251f]">Сравнение клиник</h1>
              <p className="mt-1 text-sm text-slate-500">
                До 4 клиник в одной таблице: цена, рейтинг, расстояние и запись.
              </p>
            </div>
          </div>
        </motion.div>

        <CompareTable />
      </div>
    </div>
  );
}
