import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { cn } from "@/lib/cn";
import { REQUEST_ANCHOR, RequestButton } from "@/components/services/RequestButton";
import { RequestForm } from "@/components/services/RequestForm";
import { ServiceFaq } from "@/components/services/ServiceFaq";
import { SERVICES, SOLAR_SUBJECTS, SOLUTIONS_ADVANTAGES, SOLUTIONS_FAQ, SOLUTIONS_STEPS } from "@/components/solar/data";
import { ServiceTabs } from "@/components/solar/ServiceTabs";
import { SolarCalc } from "@/components/solar/SolarCalc";
import { AdvantagesPlaque, ANCHOR, BTN_YELLOW, H2, SectionHead, SolarHero, Steps } from "@/components/solar/ui";

export const metadata: Metadata = {
  title: "Солнечные электростанции под ключ — TEC Solar Solutions",
  description:
    "Сетевые, гибридные и автономные СЭС, накопители энергии и резервное питание для бизнеса и частных объектов: обследование, расчёт, проект, поставка, монтаж и сервис. Онлайн-калькулятор стоимости.",
};

export default function SolarSolutionsPage() {
  return (
    <div className="container-page">
      <SolarHero
        kicker="TEC Solar · Solutions"
        plaque
        title="Энергетические решения под ключ"
        text="Проектируем и строим сетевые, гибридные и автономные солнечные электростанции, системы накопления энергии и резервного питания для бизнеса и частных объектов."
        checks={["Солнечные электростанции", "Накопители ESS / BESS", "Резервное питание", "Инжиниринг и монтаж"]}
        actions={
          <>
            <a href="#calc" className={BTN_YELLOW}>
              <Calculator size={18} strokeWidth={2} aria-hidden />
              Рассчитать стоимость
            </a>
            <RequestButton note={`${SOLAR_SUBJECTS.solutions} — консультация инженера`} className="bg-btn px-[24px] hover:bg-btn-hover">
              Консультация инженера
            </RequestButton>
          </>
        }
      />
      <AdvantagesPlaque items={SOLUTIONS_ADVANTAGES} />

      <section id="services" aria-labelledby="solar-services" className={cn(ANCHOR, "mt-14 lg:mt-[80px]")}>
        <SectionHead
          id="solar-services"
          title="От инженерной задачи до рабочей системы"
          lead="Пять направлений работ — одна логика проекта: от расчёта и проекта до запуска и сервиса."
        />
        <div className="mt-8 lg:mt-[40px]">
          <ServiceTabs services={SERVICES} />
        </div>
      </section>

      <section aria-labelledby="solar-how" className="mt-16 lg:mt-[92px]">
        <h2 id="solar-how" className={H2}>
          Четыре этапа реализации
        </h2>
        <div className="mt-8 lg:mt-[48px]">
          <Steps items={SOLUTIONS_STEPS} />
        </div>
      </section>

      <section id="calc" aria-labelledby="solar-calc" className={cn(ANCHOR, "mt-16 lg:mt-[92px]")}>
        <SectionHead
          id="solar-calc"
          title="Предварительный расчёт СЭС"
          lead="Выберите параметры объекта — получите ориентировочную стоимость и состав оборудования. Точную смету инженер подготовит после обследования."
        />
        <div className="mt-8 lg:mt-[40px]">
          <SolarCalc />
        </div>
      </section>

      <div className="mt-16 grid gap-12 lg:mt-[93px] lg:grid-cols-[repeat(2,minmax(0,584px))] lg:justify-between lg:gap-x-10 lg:gap-y-0">
        <section id="faq" aria-labelledby="solar-faq" className={ANCHOR}>
          <h2 id="solar-faq" className={H2}>
            Частые вопросы
          </h2>
          <ServiceFaq items={SOLUTIONS_FAQ} />
        </section>
        <section id={REQUEST_ANCHOR} aria-labelledby="solar-request" className={ANCHOR}>
          <h2 id="solar-request" className={H2}>
            Оставьте заявку
          </h2>
          <p className="mt-4 text-[18px] leading-[26px] text-g333">
            Опишите объект и задачу — инженер свяжется с вами, уточнит детали и подготовит расчёт.
          </p>
          <RequestForm service={SOLAR_SUBJECTS.solutions} />
        </section>
      </div>
    </div>
  );
}
