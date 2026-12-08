import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { REQUEST_ANCHOR } from "@/components/services/RequestButton";
import { RequestForm } from "@/components/services/RequestForm";
import { COMPETENCIES, ROUTES, SOLAR_PATHS, SOLAR_SUBJECTS } from "@/components/solar/data";
import { ANCHOR, BTN_GREY, BTN_YELLOW, CheckBand, H2, IconBadge, SectionHead, SolarHero } from "@/components/solar/ui";

export const metadata: Metadata = {
  title: "Солнечная энергетика — TEC Solar",
  description:
    "TEC Solar — направление ТЭК: оптовые поставки солнечных панелей, инверторов и аккумуляторов и солнечные электростанции под ключ — от расчёта до ввода в эксплуатацию.",
};

export default function SolarPage() {
  return (
    <>
      <div className="container-page">
        <SolarHero
          kicker="Услуги · Солнечная энергетика"
          title={
            <>
              TEC Solar.
              <br />
              Энергия для ваших задач
            </>
          }
          text="Поставляем солнечное оборудование оптом и реализуем инженерные энергетические решения — от предварительного расчёта до ввода в эксплуатацию."
          actions={
            <>
              <Link href={SOLAR_PATHS.distribution} className={BTN_YELLOW}>
                Оптовые поставки
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
              <Link href={SOLAR_PATHS.solutions} className={BTN_GREY}>
                Решения под ключ
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </>
          }
          note="Для дилеров, EPC-подрядчиков, предприятий и частных заказчиков"
        />

        {/* ── два направления ─────────────────────────────────── */}
        <section aria-labelledby="solar-routes" className="mt-16 lg:mt-[92px]">
          <SectionHead
            id="solar-routes"
            title="Выберите, что нужно вашему проекту"
            lead="От отдельной партии оборудования до готовой энергетической системы. Для каждого направления — свои условия, расчёты и заявка."
          />
          <ul className="mt-8 grid gap-4 lg:mt-[40px] lg:grid-cols-2 lg:gap-[16px]">
            {ROUTES.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[11px] bg-surface-2 p-6 transition-[background-color,box-shadow] hover:bg-white hover:shadow-card sm:p-[40px]"
                >
                  <IconBadge name={r.icon} size={64} className="absolute right-6 top-6 sm:right-[40px] sm:top-[40px]" />
                  <span className="text-[14px] font-medium leading-[20px] text-sub">{r.kicker}</span>
                  <span className="mt-4 block pr-[80px] text-[26px] font-bold leading-[32px] text-black lg:text-[28px] lg:leading-[34px]">{r.title}</span>
                  <span className="mt-4 block max-w-[470px] text-[16px] leading-[26px] text-g333">{r.text}</span>
                  <span className="mt-6 flex flex-wrap gap-2">
                    {r.tags.map((t) => (
                      <span key={t} className="inline-flex h-[30px] items-center rounded-full bg-white px-[14px] text-[13px] font-medium leading-[16px] text-g333 transition-colors group-hover:bg-btn">
                        {t}
                      </span>
                    ))}
                  </span>
                  <span className={cn(BTN_YELLOW, "mt-8 self-start group-hover:bg-brand-hover")}>
                    {r.cta}
                    <ArrowRight size={18} strokeWidth={2} aria-hidden className="transition-transform group-hover:translate-x-[3px]" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <h2 className={cn(H2, "mt-16 lg:mt-[92px]")}>Оборудование. Проекты. Поддержка.</h2>
      </div>

      <div className="mt-8 lg:mt-[40px]">
        <CheckBand items={COMPETENCIES} label="Компетенции TEC Solar" />
      </div>

      {/* ── заявка ────────────────────────────────────────────── */}
      <div className="container-page">
        <section
          id={REQUEST_ANCHOR}
          aria-labelledby="solar-request"
          className={cn(ANCHOR, "mt-16 grid gap-8 rounded-[11px] bg-surface-2 px-5 py-8 lg:mt-[92px] lg:grid-cols-[1fr_584px] lg:gap-[60px] lg:px-[62px] lg:py-[56px]")}
        >
          <div>
            <h2 id="solar-request" className={H2}>
              Не знаете, какое направление выбрать?
            </h2>
            <p className="mt-4 max-w-[440px] text-[18px] leading-[26px] text-g333">
              Опишите задачу — подскажем, что подойдёт: поставка оборудования или комплексное решение под ключ.
            </p>
          </div>
          <RequestForm service={SOLAR_SUBJECTS.home} className="lg:pt-[4px]" />
        </section>
      </div>
    </>
  );
}
