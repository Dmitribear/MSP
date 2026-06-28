"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const STEPS = [
  {
    n: "1",
    title: "Найдите нужную услугу",
    desc: "Введите анализ, процедуру или врача, и мы покажем лучшие предложения рядом с вами.",
    image: "/images/clinic-trust-object.png",
  },
  {
    n: "2",
    title: "Сравните цены и клинику",
    desc: "Смотрите стоимость, рейтинг, свежесть цены и Clinic Trust Index.",
    image: "/images/price-analytics-hero.png",
  },
  {
    n: "3",
    title: "Постройте маршрут",
    desc: "Откройте карту, выберите клинику и экономьте время до записи.",
    image: "/images/mobile-showcase.png",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl font-bold tracking-tight text-[#10251f] sm:text-3xl"
          >
            Как это работает
          </motion.h2>
          <p className="mt-2 text-sm text-slate-500">3 шага к лучшей медицинской услуге</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <motion.article
              key={step.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.35 }}
              className="relative min-h-[430px] overflow-hidden rounded-[28px] bg-[#fbfdfb] p-6 shadow-[0_24px_70px_-56px_rgba(15,42,30,.5)] ring-1 ring-[#e7efea]"
            >
              <div className="relative z-10">
                <span className="mb-5 flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white shadow-sm">
                  {step.n}
                </span>
                <h3 className="max-w-[13ch] text-2xl font-bold leading-tight text-[#10251f]">{step.title}</h3>
                <p className="mt-3 max-w-[28ch] text-sm leading-6 text-slate-600">{step.desc}</p>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-[58%]">
                <Image
                  src={step.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 390px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#fbfdfb] to-transparent" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
