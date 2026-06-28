import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { NotificationToastManager } from "@/components/layout/NotificationToastManager";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MedServicePrice.kz — Сравнение цен на медицинские услуги",
    template: "%s | MedServicePrice.kz",
  },
  description:
    "Сравнивайте цены на анализы, диагностику и консультации врачей в клиниках Казахстана.",
  keywords: [
    "медицинские услуги",
    "цены на анализы",
    "клиники Казахстана",
    "сравнение цен",
  ],
  openGraph: {
    type: "website",
    locale: "ru_KZ",
    siteName: "MedServicePrice.kz",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-white">
        <Providers>
          <Header />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer />
          <MobileBottomNav />
          <NotificationToastManager />
        </Providers>
      </body>
    </html>
  );
}
