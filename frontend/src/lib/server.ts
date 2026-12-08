import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError, type Query } from "./api";
import { ACCESS_COOKIE, CART_COOKIE } from "./auth-storage";
import type { SiteFlags } from "./shop";

/** Access token from the `tek_access` cookie (set by the client after login). */
export async function getAccessToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value || null;
}

export async function getCartCookie(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(CART_COOKIE)?.value || null;
}

/**
 * Public data: cached for 60s (ISR-style). Use for catalog tree, content, brands...
 */
export function publicGet<T>(path: string, query?: Query, revalidate = 60): Promise<T> {
  return api<T>(path, { query, revalidate });
}

/**
 * Personalized data: if the visitor has an access cookie, fetch with Authorization (no-store),
 * otherwise fall back to the cached public response. Prices depend on the account.
 */
export async function personalizedGet<T>(path: string, query?: Query, revalidate = 60): Promise<T> {
  const token = await getAccessToken();
  if (!token) return api<T>(path, { query, revalidate });
  try {
    return await api<T>(path, { query, token, revalidate: false });
  } catch (e) {
    // Expired access cookie → anonymous view; the client refreshes the token.
    if (e instanceof ApiError && e.status === 401) return api<T>(path, { query, revalidate });
    throw e;
  }
}

/** Authenticated-only data for server components (account). Returns null when not logged in / 401. */
export async function authedGet<T>(path: string, query?: Query): Promise<T | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    return await api<T>(path, { query, token, revalidate: false });
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
}

/**
 * Настройки витрины (`GET /content/site`): `online_payment` — подключена ли онлайн-оплата Алиф / ДС
 * (пока нет — тексты сайта её не обещают; API недоступен — считаем, что нет); `shop` — открыт ли интернет-магазин
 * (SHOP_ENABLED; старый API без поля и недоступный API — открыт). Кеш 60 с: переключение подхватывается за минуту.
 */
export const siteFlags = cache(async (): Promise<SiteFlags> => {
  const f = await safe(publicGet<Partial<SiteFlags>>("/content/site", undefined, 60), null);
  const catalog = f?.catalog !== false;
  return { online_payment: f?.online_payment === true, shop: catalog && f?.shop !== false, catalog };
});

/** Каталог закрыт (CATALOG_ENABLED=false): страницы каталога, товаров, поиска, брендов и избранного показывают заглушку. */
export async function catalogClosed(): Promise<boolean> {
  return !(await siteFlags()).catalog;
}

/** Страницы интернет-магазина (корзина, оформление, оплата, кабинет, регистрация): при закрытом магазине — на главную. */
export async function requireShopOpen(): Promise<void> {
  if (!(await siteFlags()).shop) redirect("/");
}

/** Swallow 404 → null so pages can call notFound(). */
export async function optional<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Never fail the page because of a secondary block: return fallback on any error. */
export async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch {
    return fallback;
  }
}
