import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Roboto } from "next/font/google";
import "./globals.css";
import type { CategoryNode } from "@/lib/types";
import { publicGet, safe, siteFlags } from "@/lib/server";
import { AppInit } from "@/components/layout/AppInit";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { Toaster } from "@/components/ui/Toaster";
import { NavProgress } from "@/components/layout/NavProgress";
import { SiteFlagsProvider } from "@/components/layout/SiteFlags";
import { ProductRequestDialog } from "@/components/product/ProductRequest";
import { SITE } from "@/lib/site";

// Figma tec.tj набран в Roboto (300/400/500/600/700/800) — variable font покрывает все начертания
const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  display: "swap",
});

/** Заголовок по умолчанию: пока интернет-магазин закрыт (SHOP_ENABLED=false), сайт — каталог, а не магазин. */
export async function generateMetadata(): Promise<Metadata> {
  const { shop } = await siteFlags();
  return {
    title: {
      default: shop ? "ТЭК — Точикэлектрокомплект: интернет-магазин электротехники" : "ТЭК — Точикэлектрокомплект: каталог электротехники",
      template: "%s — ТЭК",
    },
    description: shop
      ? "Кабели, кабеленесущие системы, светотехника, генераторы, щитовое оборудование. Доставка по Таджикистану за 48 часов. Персональные цены и кешбэк для электриков и закупщиков."
      : "Кабели, кабеленесущие системы, светотехника, генераторы, щитовое оборудование. Доставка по Таджикистану за 48 часов. Оставьте заявку — менеджер подберёт товар и рассчитает стоимость.",
    metadataBase: new URL(SITE.url),
  };
}

export const viewport: Viewport = {
  themeColor: "#ffcc33",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // всё приложение рендерится по запросу: шапка и страницы берут живые данные из API (цены, остатки, каталог),
  // а при сборке образа API недоступен. Ответы API кешируются в Data Cache (publicGet → revalidate).
  await connection();
  const [categories, flags] = await Promise.all([safe(publicGet<CategoryNode[]>("/catalog/tree", undefined, 120), []), siteFlags()]);
  return (
    <html lang="ru" data-scroll-behavior="smooth" className={`${roboto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col pb-16 md:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-[6px] focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:text-black focus:shadow-pop">
          Перейти к содержимому
        </a>
        <SiteFlagsProvider flags={flags}>
          <AppInit />
          <Suspense fallback={null}>
            <NavProgress />
          </Suspense>
          <Header categories={categories} />
          <main id="main" className="flex-1">
            {children}
          </main>
          {/* онлайн-оплата есть только в оформлении заказа — при закрытом магазине её не обещаем */}
          <Footer onlinePayment={flags.online_payment && flags.shop} />
          <MobileNav />
          {/* магазин закрыт: «Запросить» / «Оставить заявку» на товар открывают это окно */}
          {flags.shop ? null : <ProductRequestDialog />}
          <Toaster />
        </SiteFlagsProvider>
      </body>
    </html>
  );
}
