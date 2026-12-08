import { Activity, BatteryCharging, Boxes, Cable, Cpu, Grid3x3, Ruler, SolarPanel, Sun, Wrench, Zap, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconCheckBold, IconCheckCircle } from "@/components/services/icons";
import type { TitledText } from "./data";
import { SolarArt } from "./SolarArt";

/** Кнопки палитры ТЗ: жёлтая #FFCC33→#FED75B, серая #EEF0F2→#D9DDE3; 54px, r7, 16 Medium — как на страницах услуг. */
export const BTN = "inline-flex h-[54px] items-center justify-center gap-[10px] rounded-[7px] px-[24px] text-[16px] font-medium leading-[24px] text-black transition-colors";
export const BTN_YELLOW = cn(BTN, "bg-brand hover:bg-brand-hover");
export const BTN_GREY = cn(BTN, "bg-btn hover:bg-btn-hover");
export const BTN_WHITE = cn(BTN, "bg-white hover:bg-btn");

/** Отступ якорей под липкие шапку (114) и навигацию раздела (72). */
export const ANCHOR = "scroll-mt-[90px] lg:scroll-mt-[200px]";

export const H2 = "text-[26px] font-bold leading-[32px] text-black lg:text-[32px] lg:leading-[38px]";

export function SectionHead({ id, title, lead, className }: { id: string; title: string; lead?: string; className?: string }) {
  return (
    <div className={className}>
      <h2 id={id} className={H2}>
        {title}
      </h2>
      {lead ? <p className="mt-4 max-w-[760px] text-[18px] leading-[26px] text-g333">{lead}</p> : null}
    </div>
  );
}

const ICONS: Record<string, LucideIcon> = {
  sun: Sun,
  battery: BatteryCharging,
  ruler: Ruler,
  wrench: Wrench,
  pulse: Activity,
  boxes: Boxes,
  panel: SolarPanel,
  inverter: Zap,
  mount: Grid3x3,
  cable: Cable,
  control: Cpu,
};

/** Иконка в светло-жёлтом квадрате (#FEECBB) — линейная, #414141, как пиктограммы плиток сайта. */
export function IconBadge({ name, size = 48, className }: { name: keyof typeof ICONS | string; size?: number; className?: string }) {
  const Icon = ICONS[name] ?? Sun;
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-[10px] bg-brand-light text-[#414141]", className)} style={{ width: size, height: size }} aria-hidden>
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.6} />
    </span>
  );
}

/**
 * Hero раздела — та же плашка, что у страниц услуг (#F7F8F9, r11, 475px на десктопе):
 * слева метка, заголовок 40/52, текст, галки и кнопки; справа иллюстрация.
 */
export function SolarHero({
  kicker,
  title,
  text,
  checks,
  actions,
  note,
  plaque,
}: {
  kicker: string;
  title: React.ReactNode;
  text: string;
  checks?: string[];
  actions: React.ReactNode;
  note?: string;
  /** под hero идёт жёлтая плашка, наезжающая на него снизу, — нужен запас внизу */
  plaque?: boolean;
}) {
  return (
    <section aria-labelledby="solar-title" className="relative overflow-hidden rounded-[11px] bg-surface-2 lg:min-h-[475px]">
      <div className={cn("relative z-10 px-5 pb-8 pt-7 sm:px-8 lg:w-[58%] lg:py-[56px] lg:pl-[62px] lg:pr-0 xl:w-[640px]", plaque && "lg:pb-[100px]")}>
        <span className="inline-flex h-[28px] items-center rounded-full bg-brand px-[12px] text-[13px] font-semibold leading-[16px] text-black">{kicker}</span>
        <h1 id="solar-title" className="mt-5 text-balance text-[30px] font-bold leading-[38px] text-black lg:text-[40px] lg:leading-[50px]">
          {title}
        </h1>
        <p className="mt-4 max-w-[560px] text-[16px] leading-[25px] text-g333 lg:mt-5 lg:text-[18px] lg:leading-[27px]">{text}</p>
        {checks ? (
          <ul className="mt-6 grid gap-x-6 gap-y-[14px] sm:grid-cols-[auto_auto] sm:justify-start">
            {checks.map((t) => (
              <li key={t} className="flex items-start gap-[8px] text-[16px] leading-[18px] text-black">
                <IconCheckCircle className="mt-px shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        {note ? <p className="mt-5 text-[14px] leading-[20px] text-sub">{note}</p> : null}
      </div>
      <div className="relative px-5 pb-6 sm:px-8 lg:absolute lg:inset-y-0 lg:right-0 lg:flex lg:w-[46%] lg:items-center lg:p-0 lg:pr-[28px] xl:w-[560px]">
        <SolarArt className="mx-auto h-auto w-full max-w-[520px]" />
      </div>
    </section>
  );
}

/** Жёлтая плашка с тремя преимуществами, наезжающая на hero (как на страницах услуг). */
export function AdvantagesPlaque({ items }: { items: TitledText[] }) {
  return (
    <ul className="relative z-10 mx-4 -mt-6 grid gap-5 rounded-[11px] bg-brand px-6 py-5 shadow-[0_2px_8px_2px_rgba(0,0,0,0.13)] sm:grid-cols-3 lg:mx-0 lg:ml-[160px] lg:-mt-[48px] lg:w-[938px] lg:max-w-[calc(100%_-_160px)] lg:gap-x-[60px] lg:px-[60px] lg:py-[24px]">
      {items.map((a) => (
        <li key={a.title} className="text-black">
          <p className="text-[16px] font-bold leading-[18px]">{a.title}</p>
          <p className="mt-[7px] text-[14px] leading-[20px]">{a.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Нумерованные шаги в жёлтых кругах — как блок «Как мы работаем». */
export function Steps({ items, columns = 4 }: { items: TitledText[]; columns?: 1 | 4 }) {
  return (
    <ol className={cn("grid gap-8", columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-[34px]" : "gap-7")}>
      {items.map((s, i) => (
        <li key={s.title} className="relative min-h-[42px] pl-[59px] pt-[5px]">
          <span className="absolute left-0 top-0 grid size-[42px] place-items-center rounded-full bg-brand text-[20px] font-bold leading-[20px] text-g333">{i + 1}</span>
          <p className="text-[18px] font-bold leading-[20px] text-black">{s.title}</p>
          <p className="mt-[8px] max-w-[260px] text-[16px] leading-[25px] text-g333">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Серая полоса на всю ширину с четырьмя пунктами и чёрной галкой — как «советы» на страницах услуг. */
export function CheckBand({ items, label }: { items: TitledText[]; label: string }) {
  return (
    <section aria-label={label} className="bg-surface">
      <ul className="container-page grid gap-6 py-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-[40px] lg:py-[40px]">
        {items.map((t) => (
          <li key={t.title} className="relative pl-[45px]">
            <IconCheckBold className="absolute left-0 top-0 text-black" />
            <p className="pt-[4px] text-[17px] font-semibold leading-[20px] text-black">{t.title}</p>
            <p className="mt-[10px] text-[15px] leading-[23px] text-g333 lg:max-w-[250px]">{t.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
