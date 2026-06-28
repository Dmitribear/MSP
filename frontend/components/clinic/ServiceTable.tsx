"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, TrendingDown, Minus, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatRelativeDate } from "@/lib/utils";
import type { ServicePrice } from "@/types";

interface ServiceTableProps {
  services: ServicePrice[];
  onSelectService?: (service: ServicePrice) => void;
}

export function ServiceTable({ services, onSelectService }: ServiceTableProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(services.map((s) => s.category)));

  const filtered = services.filter((s) => {
    const matchQ = !query || s.serviceName.toLowerCase().includes(query.toLowerCase());
    const matchCat = !category || s.category === category;
    return matchQ && matchCat;
  });

  return (
    <div className="space-y-4">
      {/* Search + category filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Найти услугу..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setCategory(null)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              !category ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Все
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(category === c ? null : c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "услуга" : "услуг"}
      </p>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Услуга</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">Категория</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Цена</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground hidden md:table-cell">Обновлено</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <AnimatePresence initial={false}>
              {filtered.map((service, i) => (
                <motion.tr
                  key={service.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => onSelectService?.(service)}
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-sm">{service.serviceName}</span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Badge variant="secondary" className="text-xs">{service.category}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-semibold text-sm">{formatPrice(service.price)}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell">
                    <span className="text-xs text-muted-foreground">{formatRelativeDate(service.updatedAt)}</span>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Услуги не найдены
          </div>
        )}
      </div>
    </div>
  );
}
