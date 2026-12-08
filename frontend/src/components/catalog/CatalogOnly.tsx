"use client";

import { useCatalogOpen } from "@/components/layout/SiteFlags";

/** Показывает содержимое только при открытом каталоге: скелет листинга не мигает перед заглушкой «Каталог в разработке». */
export function CatalogOnly({ children }: { children: React.ReactNode }) {
  return useCatalogOpen() ? children : null;
}
