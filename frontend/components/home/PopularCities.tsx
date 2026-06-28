"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { CITIES } from "@/lib/mock-data";

export function PopularCities() {
  return (
    <section className="py-16 sm:py-20 border-b">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Города</h2>
        <p className="text-muted-foreground text-sm mb-8">Охватываем все крупные города Казахстана</p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
        >
          {CITIES.map((city, i) => (
            <motion.div
              key={city.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Link
                href={`/search?city=${encodeURIComponent(city.name)}`}
                className="group flex items-center gap-2.5 rounded-xl border bg-card p-4 hover:border-green-200 hover:shadow-card-hover transition-all duration-200"
              >
                <MapPin className="h-4 w-4 text-muted-foreground group-hover:text-green-600 transition-colors shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{city.name}</p>
                  <p className="text-xs text-muted-foreground">{city.clinicCount} клиник</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
