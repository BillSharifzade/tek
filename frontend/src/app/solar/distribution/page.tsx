import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { REQUEST_ANCHOR, RequestButton } from "@/components/services/RequestButton";
import { RequestForm } from "@/components/services/RequestForm";
import { B2B_ADVANTAGES, CATEGORIES, DISTRIBUTION_STEPS, PARTNER_PERKS, SOLAR_PATHS, SOLAR_SUBJECTS } from "@/components/solar/data";
import { ANCHOR, BTN_GREY, BTN_WHITE, CheckBand, H2, IconBadge, SectionHead, SolarHero, Steps } from "@/components/solar/ui";

export const metadata: Metadata = {
  title: "Оптовые поставки солнечного оборудования — TEC Solar Distribution",
  description:
    "Солнечные панели, инверторы, аккумуляторы и системы ESS, крепления, PV-кабель и защита оптом: комплектация проектов, технический подбор и партнёрская программа для дилеров, монтажников и EPC-подрядчиков.",
};

export default function SolarDistributionPage() {
  return (
    <>
      <div className="container-page">
        <SolarHero
          kicker="TEC Solar · Distribution"
          title="Оптовые поставки солнечного оборудования"
          text="Комплектуем проекты и снабжаем дилеров, монтажные организации, проектировщиков и EPC-подрядчиков солнечными панелями, инверторами, накопителями энергии и электротехническими компонентами."
          checks={["Проектная комплектация", "Оптовые партии", "Технический подбор", "B2B-партнёрство"]}
          actions={
            <>
              <RequestButton note={`${SOLAR_SUBJECTS.distribution} — запрос оптового КП`} className="px-[24px]">
                Запросить оптовое КП
              </RequestButton>
              <Link href={SOLAR_PATHS.catalog} className={BTN_GREY}>
                Перейти в каталог
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </>
          }
        />

        {/* ── ассортимент ───────────────────────────────────────── */}
        <section aria-labelledby="solar-range" className="mt-16 lg:mt-[92px]">
          <SectionHead
            id="solar-range"
            title="Оборудование для солнечных и резервных энергосистем"
            lead="Товары с ценами и наличием — в каталоге ТЭК. Здесь — направления поставок и запрос на комплектацию."
          />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-[40px] lg:grid-cols-3 lg:gap-[16px]">
            {CATEGORIES.map((c) => (
              <li key={c.title} className="flex gap-5 rounded-[11px] bg-surface-2 p-6 lg:min-h-[140px] lg:p-[28px]">
                <IconBadge name={c.icon} size={56} />
                <div>
                  <h3 className="text-[17px] font-bold leading-[22px] text-black">{c.title}</h3>
                  <p className="mt-2 text-[14px] leading-[21px] text-sub">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href={SOLAR_PATHS.catalog} className={BTN_GREY}>
              Каталог солнечной энергетики
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
            <span className="text-[14px] leading-[20px] text-sub">Единый каталог ТЭК — без дублирования товаров</span>
          </div>
        </section>

        <h2 className={cn(H2, "mt-16 lg:mt-[92px]")}>Поставка под спецификацию и задачу проекта</h2>
      </div>

      <div className="mt-8 lg:mt-[40px]">
        <CheckBand items={B2B_ADVANTAGES} label="Преимущества для B2B" />
      </div>

      <div className="container-page">
        {/* ── партнёрская программа + порядок работы ─────────────────── */}
        <div className="mt-16 grid gap-12 lg:mt-[92px] lg:grid-cols-[584px_1fr] lg:gap-[80px]">
          <section aria-labelledby="solar-partner" className="rounded-[11px] bg-brand p-6 sm:p-[40px]">
            <span className="text-[14px] font-medium leading-[20px] text-black/70">Сотрудничество</span>
            <h2 id="solar-partner" className="mt-3 text-[26px] font-bold leading-[32px] text-black lg:text-[30px] lg:leading-[36px]">
              Партнёрская программа TEC Solar
            </h2>
            <p className="mt-3 text-[16px] leading-[25px] text-black">Для дилеров, интеграторов, монтажных организаций и EPC-подрядчиков.</p>
            <ul className="mt-6 flex flex-col gap-[12px]">
              {PARTNER_PERKS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[16px] leading-[22px] text-black">
                  <span className="mt-px grid size-[22px] shrink-0 place-items-center rounded-full bg-white">
                    <Check size={14} strokeWidth={3} aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <RequestButton note={`${SOLAR_SUBJECTS.distribution} — партнёрская программа`} className={cn(BTN_WHITE, "mt-8 px-[24px]")}>
              Стать партнёром
            </RequestButton>
          </section>

          <section aria-labelledby="solar-steps" className="lg:pt-[8px]">
            <h2 id="solar-steps" className={H2}>
              Четыре шага до поставки
            </h2>
            <div className="mt-8 lg:mt-[40px]">
              <Steps items={DISTRIBUTION_STEPS} columns={1} />
            </div>
          </section>
        </div>

        {/* ── заявка ────────────────────────────────────────────── */}
        <section
          id={REQUEST_ANCHOR}
          aria-labelledby="solar-request"
          className={cn(ANCHOR, "mt-16 grid gap-8 rounded-[11px] bg-surface-2 px-5 py-8 lg:mt-[92px] lg:grid-cols-[1fr_584px] lg:gap-[60px] lg:px-[62px] lg:py-[56px]")}
        >
          <div>
            <h2 id="solar-request" className={H2}>
              Получите предложение под ваш объём
            </h2>
            <p className="mt-4 max-w-[440px] text-[18px] leading-[26px] text-g333">
              Перечислите оборудование и количество или опишите задачу — подготовим коммерческое предложение. Спецификацию (BOM, RFQ) менеджер попросит прислать на
              почту.
            </p>
          </div>
          <RequestForm service={SOLAR_SUBJECTS.distribution} className="lg:pt-[4px]" />
        </section>
      </div>
    </>
  );
}
