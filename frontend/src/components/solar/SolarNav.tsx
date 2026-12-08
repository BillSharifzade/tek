"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { FADE_X, useScrollFade } from "@/components/layout/ScrollFade";
import { SOLAR_PATHS } from "./data";

const ITEMS = [
  { href: SOLAR_PATHS.home, label: "TEC Solar", weight: 220 },
  { href: SOLAR_PATHS.solutions, label: "Решения под ключ", weight: 300 },
  { href: SOLAR_PATHS.distribution, label: "Оптовые поставки", weight: 300 },
  { href: SOLAR_PATHS.calc, label: "Калькулятор СЭС", weight: 260 },
];

/**
 * Навигация раздела «Солнечная энергетика» — в том же виде, что сегмент-меню страниц услуг
 * (серый контейнер #EEF0F2 r10, активный пункт — белый r7 с тенью). Липкая под шапкой на десктопе.
 */
export function SolarNav() {
  const pathname = usePathname();
  const stripRef = useScrollFade<HTMLElement>();
  return (
    <div className="relative z-30 bg-white lg:sticky lg:top-[114px]">
      <div className="container-page pb-[16px] pt-[15px]">
        <nav ref={stripRef} aria-label="Солнечная энергетика" className={cn(FADE_X, "scrollbar-none overflow-x-auto rounded-[10px] bg-btn lg:overflow-visible")}>
          <ul className="flex h-[41px] min-w-max p-[4px] lg:min-w-0">
            {ITEMS.map((it) => {
              const on = !it.href.includes("#") && pathname === it.href;
              return (
                <li key={it.href} className="flex" style={{ flex: `${it.weight} 1 0%` }}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex h-[33px] w-full items-center justify-center whitespace-nowrap rounded-[7px] px-4 text-[15px] font-semibold leading-[20px] transition-colors",
                      on ? "bg-white text-black shadow-soft" : "text-g333 hover:text-black",
                    )}
                  >
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
