/**
 * Режим «интернет-магазин закрыт» (бэкенд: SHOP_ENABLED=false → `GET /content/site` отдаёт `shop: false`).
 * Каталог с ценами открыт, а корзина, оформление, оплата, регистрация и кабинет покупателя — нет:
 * сервер уводит с этих страниц на главную, вместо «В корзину» — заявка менеджеру (lead kind `product`).
 */

/** Настройки витрины из `GET /content/site`. */
export interface SiteFlags {
  /** онлайн-оплата Алиф / ДС подключена */
  online_payment: boolean;
  /** интернет-магазин открыт: корзина, заказы, регистрация, кабинет покупателя */
  shop: boolean;
  /** каталог открыт (CATALOG_ENABLED); закрыт — на страницах каталога заглушка «Каталог в разработке», магазин тоже закрыт */
  catalog: boolean;
}

/** Разделы интернет-магазина: при закрытом магазине недоступны. */
export const SHOP_PATHS = ["/cart", "/checkout", "/payment", "/account", "/register"] as const;

export function isShopPath(path: string): boolean {
  const p = path.split(/[?#]/)[0];
  return SHOP_PATHS.some((s) => p === s || p.startsWith(`${s}/`));
}

/** Текущее значение для кода вне React (сторы корзины и избранного); выставляет SiteFlagsProvider. */
const current = { shop: true };

export function shopOpenNow(): boolean {
  return current.shop;
}

export function setShopOpenNow(open: boolean) {
  current.shop = open;
}
