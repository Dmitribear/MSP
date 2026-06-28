"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Grid2X2, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORIES, CITIES, POPULAR_SERVICES } from "@/lib/mock-data";

type SelectOption = string | { label: string; value: string };

type ComboSelectProps = {
  label: string;
  value: string;
  placeholder: string;
  options: SelectOption[];
  icon: ReactNode;
  onChange: (value: string) => void;
};

function ComboSelect({ label, value, placeholder, options, icon, onChange }: ComboSelectProps) {
  const [open, setOpen] = useState(false);
  const normalized = options.map((option) => (typeof option === "string" ? { label: option, value: option } : option));
  const selected = normalized.find((option) => option.value === value || option.label === value);

  return (
    <div className="relative h-full min-w-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        onBlur={() => setTimeout(() => setOpen(false), 140)}
        className="flex h-full w-full items-center gap-3 px-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-medium text-slate-500">{label}</span>
          <span className="mt-0.5 block truncate text-[15px] font-semibold text-[#17231f]">
            {selected?.label || value || placeholder}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-2 right-2 top-[calc(100%+8px)] z-[1000] max-h-72 overflow-y-auto rounded-2xl bg-white p-2 shadow-[0_24px_70px_-32px_rgba(15,42,30,.45)] ring-1 ring-[#e5eee8] scrollbar-thin"
          >
            {normalized.map((option) => (
              <button
                key={option.value || option.label}
                type="button"
                onMouseDown={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#17231f] transition-colors hover:bg-green-50 ${
                  value === option.value || value === option.label ? "bg-green-50 text-green-700" : ""
                }`}
              >
                {option.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const PLACEHOLDERS = [
  "Например, ОАК, МРТ, терапевт",
  "Общий анализ крови",
  "УЗИ щитовидной железы",
  "Кардиолог",
];

const PRICE_OPTIONS = [
  { label: "Любой", value: "" },
  { label: "до 2 000 ₸", value: "2000" },
  { label: "до 5 000 ₸", value: "5000" },
  { label: "до 10 000 ₸", value: "10000" },
  { label: "до 20 000 ₸", value: "20000" },
  { label: "до 50 000 ₸", value: "50000" },
];

const POPULAR_QUERIES = [
  "Общий анализ крови",
  "МРТ головного мозга",
  "УЗИ щитовидной железы",
  "Кардиолог",
  "Гастроскопия",
];

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("Алматы");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setPlaceholderIndex((index) => (index + 1) % PLACEHOLDERS.length), 3200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const savedCity = window.localStorage.getItem("msp:selected-city");
    if (savedCity) setCity(savedCity);

    const onCityChange = (event: Event) => {
      const detail = (event as CustomEvent<{ city?: string }>).detail;
      if (detail?.city) setCity(detail.city);
    };

    window.addEventListener("msp:city-change", onCityChange);
    return () => window.removeEventListener("msp:city-change", onCityChange);
  }, []);

  useEffect(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      setSuggestions([]);
      return;
    }

    setSuggestions(
      POPULAR_SERVICES.filter((service) => service.toLowerCase().includes(normalized)).slice(0, 6)
    );
  }, [query]);

  const handleSearch = (overrideQuery?: string) => {
    const term = overrideQuery ?? query;
    const params = new URLSearchParams();
    if (term.trim()) params.set("q", term.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    if (maxPrice) params.set("maxPrice", maxPrice);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <section className="relative overflow-visible border-b border-[#edf1ee] bg-white">
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <div
          className="absolute inset-y-0 right-0 w-[62%] bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero-bg.png')" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#fff_0%,#fff_42%,rgba(255,255,255,.84)_58%,rgba(255,255,255,.16)_100%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 md:pb-16 md:pt-16 lg:pb-20">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-[780px] text-[31px] font-extrabold leading-[1.08] tracking-tight text-[#10251f] sm:text-[52px] lg:text-[56px]"
        >
          Найдите лучший вариант
          <br className="hidden sm:block" />
          <span className="sm:hidden"> </span>
          для вашего <span className="text-green-600">здоровья</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45 }}
          className="mt-4 max-w-xl text-[15px] leading-6 text-slate-600 sm:mt-5 sm:text-[18px] sm:leading-7"
        >
          Сравнивайте цены на анализы, приёмы врачей, диагностику и процедуры в клиниках вашего города
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.45 }}
          className="relative z-[500] mt-6 max-w-6xl sm:mt-8"
        >
          <div className="overflow-visible rounded-[24px] bg-white p-2 shadow-[0_26px_70px_-38px_rgba(15,42,30,.38)] backdrop-blur md:border md:border-[#e6ece8]">
            <div className="hidden h-[76px] items-stretch divide-x divide-[#edf1ee] md:flex">
              <div className="relative flex-[1.9] min-w-0">
                <span className="absolute left-5 top-3 text-[12px] font-medium text-slate-500">Какая услуга?</span>
                <Search className="absolute bottom-[18px] left-5 h-5 w-5 text-[#10251f]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 140)}
                  onKeyDown={(event) => event.key === "Enter" && handleSearch()}
                  placeholder={PLACEHOLDERS[placeholderIndex]}
                  className="h-full w-full rounded-2xl bg-transparent pb-3 pl-12 pr-5 pt-8 text-[15px] font-semibold text-[#17231f] outline-none placeholder:font-normal placeholder:text-slate-400"
                  aria-label="Поиск услуги"
                />
              </div>

              <div className="w-[220px] shrink-0">
                <ComboSelect
                  label="Категория"
                  value={category}
                  placeholder="Все категории"
                  options={[{ label: "Все категории", value: "" }, ...CATEGORIES.map((item) => ({ label: item.name, value: item.name }))]}
                  icon={<Grid2X2 className="h-4 w-4" />}
                  onChange={setCategory}
                />
              </div>

              <div className="w-[190px] shrink-0">
                <ComboSelect
                  label="Город"
                  value={city}
                  placeholder="Алматы"
                  options={CITIES.map((item) => item.name)}
                  icon={<MapPin className="h-4 w-4" />}
                  onChange={(value) => {
                    setCity(value);
                    window.localStorage.setItem("msp:selected-city", value);
                    window.dispatchEvent(new CustomEvent("msp:city-change", { detail: { city: value } }));
                  }}
                />
              </div>

              <div className="w-[210px] shrink-0">
                <ComboSelect
                  label="Диапазон цен"
                  value={maxPrice}
                  placeholder="Любой"
                  options={PRICE_OPTIONS}
                  icon={<SlidersHorizontal className="h-4 w-4" />}
                  onChange={setMaxPrice}
                />
              </div>

              <div className="flex shrink-0 items-center p-2.5">
                <Button size="lg" className="h-full rounded-[16px] px-6 text-[15px] font-bold" onClick={() => handleSearch()}>
                  Найти предложения
                </Button>
              </div>
            </div>

            <div className="md:hidden">
              <div className="relative h-14">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && handleSearch()}
                  placeholder="Поиск услуги или клиники"
                  className="h-full w-full rounded-[20px] bg-transparent pl-11 pr-14 text-sm outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => handleSearch()}
                  className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-green-600 text-white"
                  aria-label="Найти"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute left-2 top-[calc(100%+8px)] z-[1000] w-full max-w-[430px] overflow-hidden rounded-2xl bg-white p-2 shadow-[0_24px_70px_-32px_rgba(15,42,30,.45)] ring-1 ring-[#e5eee8]"
              >
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onMouseDown={() => {
                      setQuery(suggestion);
                      handleSearch(suggestion);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#17231f] transition-colors hover:bg-green-50"
                  >
                    <Search className="h-4 w-4 text-slate-400" />
                    {suggestion}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.4 }}
          className="mt-5 md:hidden"
        >
          <button
            type="button"
            onClick={() => handleSearch("Общий анализ крови")}
            className="relative flex min-h-[126px] w-full overflow-hidden rounded-[24px] bg-[#eaf8ee] p-4 text-left shadow-[0_18px_50px_-38px_rgba(22,101,52,.48)]"
          >
            <div className="relative z-10 max-w-[58%]">
              <p className="text-sm font-bold text-[#10251f]">Лучшие предложения недели</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">Скидки до 38% на анализы и процедуры</p>
              <span className="mt-3 inline-flex rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">Смотреть</span>
            </div>
            <Image
              src="/images/promo-discount-object.png"
              alt=""
              fill
              sizes="360px"
              className="object-cover object-[62%_50%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#eaf8ee] via-[#eaf8ee]/90 to-transparent" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.4 }}
          className="relative z-10 mt-5 hidden flex-wrap items-center gap-3 md:flex"
        >
          <span className="text-sm font-medium text-slate-600">Популярные запросы:</span>
          {POPULAR_QUERIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                handleSearch(item);
              }}
              className="rounded-full bg-[#f1f5f2] px-4 py-2 text-sm font-medium text-[#17231f] transition-colors hover:bg-green-50 hover:text-green-700"
            >
              {item}
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
