import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/lib/site";
import { DirectionTile, SERVICE_DIRECTIONS } from "@/components/home/Directions";
import { RequestForm } from "@/components/services/RequestForm";

/** Метаданные страниц каталога, пока он закрыт: без индексации, чтобы заглушка не попала в поиск. */
export const CATALOG_SOON_METADATA: Metadata = {
  title: "Каталог в разработке",
  robots: { index: false, follow: true },
};

/**
 * Заглушка «Каталог в разработке» (CATALOG_ENABLED=false): вместо каталога, карточек товаров, поиска, брендов и избранного.
 * Телефон и заявка — чтобы клиент всё равно получил товар через менеджера; ниже — разделы сайта, которые работают.
 */
export function CatalogSoon() {
  return (
    <div className="container-page pb-[93px]">
      <section
        aria-labelledby="catalog-soon"
        className="mt-6 grid gap-8 rounded-[11px] bg-surface-2 px-5 py-8 lg:mt-[40px] lg:grid-cols-[1fr_584px] lg:gap-[60px] lg:px-[62px] lg:py-[56px]"
      >
        <div>
          <Image src="/figma/icons/dir-shop.svg" alt="" width={96} height={96} className="size-[72px] lg:size-[96px]" />
          <h1 id="catalog-soon" className="mt-6 text-[28px] font-bold leading-[34px] text-black lg:text-[35px] lg:leading-[42px]">
            Каталог в разработке
          </h1>
          <p className="mt-4 max-w-[470px] text-[18px] leading-[26px] text-g333">
            Скоро здесь появится каталог ТЭК с ценами и наличием на складах. А пока менеджер подберёт товар и подготовит предложение — позвоните
            или оставьте заявку.
          </p>
          <a
            href={SITE.phoneHref}
            className="mt-7 inline-flex h-[54px] items-center rounded-[7px] bg-brand px-[24px] text-[16px] font-medium leading-[24px] text-black transition-colors hover:bg-brand-hover tnum"
          >
            {SITE.phone}
          </a>
          <p className="mt-3 text-[14px] leading-[20px] text-sub">{SITE.hours}</p>
        </div>
        <div className="lg:pt-[6px]">
          <p className="text-[20px] font-bold leading-[24px] text-black">Заявка на подбор товара</p>
          <p className="mt-2 text-[14px] leading-[20px] text-sub">Перечислите позиции, количество или артикулы — ответим в течение рабочего дня.</p>
          <RequestForm service="Каталог: подбор товара" className="mt-[20px]" />
        </div>
      </section>

      <h2 className="mt-14 text-[22px] font-bold leading-[28px] text-black lg:mt-[64px] lg:text-[26px] lg:leading-[30px]">Уже работают</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-[16px]">
        {[SERVICE_DIRECTIONS.solar, SERVICE_DIRECTIONS.generators, SERVICE_DIRECTIONS.designers].map((t) => (
          <li key={t.href}>
            <DirectionTile t={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}
