import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { PopularServices } from "@/components/home/PopularServices";
import { PopularCities } from "@/components/home/PopularCities";
import { HowItWorks } from "@/components/home/HowItWorks";
import { StatsSection } from "@/components/home/StatsSection";
import { PromoCards } from "@/components/home/PromoCards";

export const metadata: Metadata = {
  title: "MedServicePrice.kz — Сравните цены на медицинские услуги",
};

export default function HomePage() {
  return (
    <div className="flex flex-col bg-white">
      <HeroSection />
      <PopularServices />
      <StatsSection />
      <PromoCards />
      <HowItWorks />
      <PopularCities />
    </div>
  );
}
