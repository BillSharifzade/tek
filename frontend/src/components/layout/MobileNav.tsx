"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBasket, IconHeart, IconProfile } from "@/components/icons/figma";
import { useHydrated } from "@/lib/hooks";
import { useCart, selectCartCount } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { useAuth } from "@/store/auth";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";
import { useCatalogOpen, useShopOpen } from "./SiteFlags";

/** Услуги (гаечный ключ) — в толщине линий иконок шапки, 23×23: пункт вместо «Избранного», пока каталог закрыт. */
function IconServices(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={23} height={23} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Дом — в толщине линий иконок шапки (≈2px), 23×23. */
function IconHome(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={23} height={23} viewBox="0 0 23 23" fill="none" aria-hidden="true" {...props}>
      <path d="M3 9.6 11.5 2.6 20 9.6V19a1.6 1.6 0 0 1-1.6 1.6h-4.2v-6.2H8.8v6.2H4.6A1.6 1.6 0 0 1 3 19V9.6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Три линии — как у жёлтой кнопки «Каталог» в шапке. */
function IconCatalog(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={23} height={23} viewBox="0 0 23 23" fill="none" aria-hidden="true" {...props}>
      <path d="M4 6h15M4 11.5h15M4 17h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Трубка — в той же толщине линий (≈2px), 23×23: «Позвонить» вместо корзины, пока магазин закрыт. */
function IconPhone(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width={23} height={23} viewBox="0 0 23 23" fill="none" aria-hidden="true" {...props}>
      <path
        d="M20.4 16.1v2.7a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.8-2.8 17.5 17.5 0 0 1-5.4-5.4 17.8 17.8 0 0 1-2.8-7.8 1.8 1.8 0 0 1 1.8-2H7a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L7.8 9.7a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.9Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Нижняя навигация (мобайл) в цветах макета: белая, линия #EBEDF8 как под шапкой, иконки шапки,
 * подписи 11px #666 → активный пункт чёрный с жёлтой полосой #FFCC33, счётчик — красный кружок #DF3128 как у корзины.
 * Магазин закрыт (SHOP_ENABLED=false): четыре пункта — Главная, Каталог, Избранное и «Позвонить» (вместо корзины и профиля).
 * Каталог закрыт (CATALOG_ENABLED=false): вместо «Избранного» — «Услуги».
 */
export function MobileNav() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const shop = useShopOpen();
  const catalog = useCatalogOpen();
  const cartCount = useCart(selectCartCount);
  const favCount = useFavorites((s) => s.ids.length);
  const user = useAuth((s) => s.user);

  const items = [
    { href: "/", label: "Главная", Icon: IconHome, count: 0, match: (p: string) => p === "/" },
    { href: "/catalog", label: "Каталог", Icon: IconCatalog, count: 0, match: (p: string) => p.startsWith("/catalog") || p.startsWith("/product") || p.startsWith("/brands") },
    catalog
      ? { href: shop && hydrated && user ? "/account/favorites" : "/favorites", label: "Избранное", Icon: IconHeart, count: hydrated ? favCount : 0, match: (p: string) => p.startsWith("/account/favorites") || p === "/favorites" }
      : { href: "/services", label: "Услуги", Icon: IconServices, count: 0, match: (p: string) => p.startsWith("/services") || p.startsWith("/solar") },
    ...(shop
      ? [
          { href: "/cart", label: "Корзина", Icon: IconBasket, count: hydrated ? cartCount : 0, match: (p: string) => p.startsWith("/cart") || p.startsWith("/checkout") },
          { href: hydrated && user ? "/account" : "/login", label: "Профиль", Icon: IconProfile, count: 0, match: (p: string) => (p.startsWith("/account") && !p.startsWith("/account/favorites")) || p === "/login" || p === "/register" },
        ]
      : [{ href: SITE.phoneHref, label: "Позвонить", Icon: IconPhone, count: 0, match: () => false, external: true }]),
  ];
  const itemCls = "relative flex h-[56px] flex-col items-center justify-center gap-[4px] text-[11px] leading-[12px] transition-colors";

  return (
    <nav aria-label="Мобильная навигация" className="fixed inset-x-0 bottom-0 z-[85] border-t border-line-2 bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.05)] md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <ul className={cn("grid", shop ? "grid-cols-5" : "grid-cols-4")}>
        {items.map(({ href, label, Icon, count, match, ...rest }) => {
          const active = match(pathname);
          const body = (
            <>
              {active ? <span aria-hidden className="absolute inset-x-[22%] top-0 h-[3px] rounded-b-[3px] bg-brand" /> : null}
              <span className="relative flex h-[23px] items-center">
                <Icon className="h-[21px] w-auto" />
                {count ? (
                  <span className="absolute -right-[10px] -top-[5px] flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-sale px-[4px] text-[11px] font-bold leading-[12px] text-white tnum">
                    {count > 99 ? "99+" : count}
                  </span>
                ) : null}
              </span>
              {label}
            </>
          );
          return (
            <li key={label}>
              {"external" in rest ? (
                // tel: — обычная ссылка, не переход next/link
                <a href={href} aria-label={`Позвонить: ${SITE.phone}`} className={cn(itemCls, "text-sub hover:text-black")}>
                  {body}
                </a>
              ) : (
                <Link href={href} aria-current={active ? "page" : undefined} className={cn(itemCls, active ? "text-black" : "text-sub hover:text-black")}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
