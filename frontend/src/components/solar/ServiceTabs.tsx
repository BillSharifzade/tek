"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { FADE_X, useScrollFade } from "@/components/layout/ScrollFade";
import { IconWarnTriangle } from "@/components/services/icons";
import { RequestButton } from "@/components/services/RequestButton";
import { SOLAR_SUBJECTS, type SolarService } from "./data";
import { IconBadge } from "./ui";

/**
 * Услуги TEC Solar Solutions: сегмент-меню как у прайса страниц услуг, под ним — описание, перечень и карточка с заявкой.
 * Все панели лежат в одной ячейке грида: высота блока = самой высокой панели, при переключении страница не прыгает.
 */
export function ServiceTabs({ services }: { services: SolarService[] }) {
  const uid = useId();
  const stripRef = useScrollFade<HTMLDivElement>();
  const [active, setActive] = useState(services[0]?.id);

  return (
    <div>
      <div ref={stripRef} className={cn(FADE_X, "scrollbar-none -mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0")}>
        <div role="tablist" aria-label="Услуги TEC Solar" className="flex h-[41px] w-max gap-[4px] rounded-[10px] bg-btn p-[4px] lg:w-full">
          {services.map((s) => {
            const on = s.id === active;
            return (
              <button
                key={s.id}
                id={`${uid}-tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${uid}-panel-${s.id}`}
                onClick={() => setActive(s.id)}
                className={cn(
                  "h-[33px] grow whitespace-nowrap rounded-[7px] px-[20px] text-[14px] font-medium leading-[20px] transition-colors",
                  on ? "bg-white text-black shadow-soft" : "text-g333 hover:text-black",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid [grid-template-areas:'stack'] lg:mt-[40px]">
        {services.map((s) => {
          const on = s.id === active;
          return (
            <div
              key={s.id}
              id={`${uid}-panel-${s.id}`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${s.id}`}
              inert={!on}
              className={cn("[grid-area:stack]", on ? "visible animate-fade-in" : "invisible")}
            >
              <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
                <div className="min-w-0 lg:max-w-[760px]">
                  <h3 className="text-[24px] font-bold leading-[30px] text-black lg:text-[28px] lg:leading-[34px]">{s.title}</h3>
                  <p className="mt-4 text-[16px] leading-[26px] text-g333">{s.text}</p>
                  <p className="mt-7 text-[16px] font-bold leading-[20px] text-black">Что входит</p>
                  <ul className="mt-4 grid gap-x-8 gap-y-[10px] sm:grid-cols-2">
                    {s.items.map((it) => (
                      <li key={it} className="relative pl-[18px] text-[15px] leading-[22px] text-g333 before:absolute before:left-0 before:top-[9px] before:size-[6px] before:rounded-full before:bg-brand">
                        {it}
                      </li>
                    ))}
                  </ul>
                  {s.notice ? (
                    <p className="mt-7 flex items-start gap-3 rounded-[7px] bg-brand-light px-4 py-[13px] text-[14px] leading-[20px] text-black">
                      <IconWarnTriangle className="mt-px shrink-0" />
                      <span>
                        <b className="font-semibold">{s.notice.lead}:</b> {s.notice.text}
                      </span>
                    </p>
                  ) : null}
                </div>
                <div className="w-full shrink-0 rounded-[11px] bg-white p-7 shadow-card lg:w-[417px]">
                  <IconBadge name={s.icon} size={56} />
                  <p className="mt-5 text-[18px] font-bold leading-[24px] text-black">{s.title}</p>
                  <p className="mt-2 text-[14px] leading-[21px] text-sub">
                    Инженер ТЭК разберёт задачу и подготовит предложение — свяжемся с вами в течение рабочего дня.
                  </p>
                  <RequestButton note={`${SOLAR_SUBJECTS.solutions} — ${s.title}`} className="mt-6 w-full">
                    {s.cta}
                  </RequestButton>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
