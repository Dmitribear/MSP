"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Navigation, Search } from "lucide-react";

const PROMOS = [
  {
    href: "/search",
    title: "Лучшие предложения недели",
    subtitle: "Скидки до 38% на анализы и медицинские услуги рядом с вами",
    cta: "Смотреть предложения",
    image: "/images/promo-discount-object.png",
    icon: Search,
  },
  {
    href: "/map",
    title: "500+ клиник по Казахстану",
    subtitle: "Выбирайте лучшие клиники на карте и стройте маршрут без лишних шагов",
    cta: "Исследовать карту",
    image: "/images/kazakhstan-clinic-map.png",
    icon: Navigation,
  },
];

export function PromoCards() {
  return (
    <section className="py-8 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-5 md:grid-cols-2">
          {PROMOS.map((promo, index) => {
            const Icon = promo.icon;
            return (
              <motion.div
                key={promo.href}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Link
                  href={promo.href}
                  className="group relative block min-h-[290px] overflow-hidden rounded-[28px] bg-[#eef8f1] p-6 shadow-[0_24px_70px_-52px_rgba(15,42,30,.55)] transition-transform hover:-translate-y-0.5 sm:min-h-[330px] sm:p-8"
                >
                  <Image
                    src={promo.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 620px"
                    className="object-cover object-[62%_50%] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#eef8f1] via-[#eef8f1]/92 to-[#eef8f1]/20" />
                  <div className="relative z-10 flex min-h-[240px] max-w-[330px] flex-col justify-between sm:min-h-[270px]">
                    <div>
                      <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-green-700 shadow-sm">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="text-2xl font-bold leading-tight text-[#10251f] sm:text-3xl">{promo.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{promo.subtitle}</p>
                    </div>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#10251f] shadow-sm">
                      {promo.cta}
                      <ArrowRight className="h-4 w-4 text-green-700 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
