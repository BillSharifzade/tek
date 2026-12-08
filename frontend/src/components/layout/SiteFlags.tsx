"use client";

import { createContext, useContext, useLayoutEffect } from "react";
import { setShopOpenNow, type SiteFlags } from "@/lib/shop";

const Ctx = createContext<SiteFlags>({ online_payment: false, shop: true, catalog: true });

/**
 * Настройки витрины (`GET /content/site`) для клиентских компонентов: корневой layout получает их на сервере
 * и передаёт сюда, поэтому серверный HTML и гидратация совпадают (без мигания корзины при закрытом магазине).
 */
export function SiteFlagsProvider({ flags, children }: { flags: SiteFlags; children: React.ReactNode }) {
  // layout-эффект — раньше обычных эффектов детей (AppInit, сторы): корзина при закрытом магазине не загружается
  useLayoutEffect(() => setShopOpenNow(flags.shop), [flags.shop]);
  return <Ctx.Provider value={flags}>{children}</Ctx.Provider>;
}

export function useSiteFlags(): SiteFlags {
  return useContext(Ctx);
}

/** Интернет-магазин открыт (корзина, заказы, кабинет покупателя); false — вместо покупки заявка менеджеру. */
export function useShopOpen(): boolean {
  return useContext(Ctx).shop;
}

/** Каталог открыт; false — вместо каталога заглушка «Каталог в разработке», в шапке нет подсказок поиска и «Избранного». */
export function useCatalogOpen(): boolean {
  return useContext(Ctx).catalog;
}
