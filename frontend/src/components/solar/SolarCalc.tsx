"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { int } from "@/lib/format";
import { Select } from "@/components/ui/Select";
import { IconWarnTriangle } from "@/components/services/icons";
import { RequestButton } from "@/components/services/RequestButton";
import {
  BATTERY_OPTIONS,
  BRAND_OPTIONS,
  CALC,
  MOUNT_OPTIONS,
  SYSTEM_OPTIONS,
  type BatteryMode,
  type MountType,
  type SystemType,
} from "./data";

interface Result {
  panels: number;
  panelKw: number;
  batteryKwh: number;
  total: number;
}

/** Ориентировочная стоимость: формула прототипа заказчика, коэффициенты — в data.ts (CALC). */
function estimate(kw: number, system: SystemType, mount: MountType, battery: BatteryMode): Result {
  let batteryKwh = battery === "none" ? 0 : battery === "double" ? kw * 2 : kw;
  if (system === "grid") batteryKwh = 0;
  if (system === "offgrid" && batteryKwh === 0) batteryKwh = kw;
  const panels = Math.ceil((kw * 1000) / CALC.panelW);
  const extraBattery = Math.max(0, batteryKwh - kw) * CALC.extraBatteryPerKwh;
  const noBatteryDiscount = batteryKwh === 0 && system !== "grid" ? kw * CALC.noBatteryDiscountPerKw : 0;
  const total = Math.round((kw * CALC.basePerKw[system] - noBatteryDiscount) * CALC.mount[mount] + extraBattery);
  return { panels, panelKw: (panels * CALC.panelW) / 1000, batteryKwh, total };
}

const som = (n: number) => `${int(n)} с.`;
const kwFmt = (n: number) => n.toLocaleString("ru-RU", { maximumFractionDigits: 2 });

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: (v: T) => boolean;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <p id={id} className="text-[15px] font-semibold leading-[20px] text-black">
        {label}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-[4px] rounded-[10px] bg-btn p-[4px]">
        {options.map((o) => {
          const on = o.value === value;
          const off = disabled?.(o.value) ?? false;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={off}
              onClick={() => onChange(o.value)}
              className={cn(
                "min-h-[33px] rounded-[7px] px-2 py-[6px] text-[14px] font-medium leading-[18px] transition-colors",
                on ? "bg-white text-black shadow-soft" : "text-g333 hover:text-black",
                off && "text-muted hover:text-muted",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Калькулятор «Предварительный расчёт СЭС»: слева параметры объекта, справа — ориентир стоимости и состав.
 * «Получить подробное КП» переносит параметры расчёта в примечание формы заявки внизу страницы.
 */
export function SolarCalc() {
  const kwId = useId();
  const brandId = useId();
  const [system, setSystem] = useState<SystemType>("hybrid");
  const [kw, setKw] = useState<number>(CALC.kw.initial);
  const [mount, setMount] = useState<MountType>("roof");
  const [battery, setBattery] = useState<BatteryMode>("same");
  const [brand, setBrand] = useState(BRAND_OPTIONS[0].value);

  const r = useMemo(() => estimate(kw, system, mount, battery), [kw, system, mount, battery]);
  const brandLabel = BRAND_OPTIONS.find((b) => b.value === brand)?.label ?? "";
  const effectiveBattery: BatteryMode = system === "grid" ? "none" : system === "offgrid" && battery === "none" ? "same" : battery;

  const summary = [
    `расчёт СЭС — ${SYSTEM_OPTIONS.find((o) => o.value === system)?.label.toLowerCase()}`,
    `${kw} кВт`,
    MOUNT_OPTIONS.find((o) => o.value === mount)?.label.toLowerCase(),
    `панели ${r.panels} × ${CALC.panelW} Вт`,
    r.batteryKwh ? `АКБ ≈ ${r.batteryKwh} кВт·ч` : "без АКБ",
    brandLabel,
    `ориентир ${som(r.total)}`,
  ].join(", ");

  const pct = ((kw - CALC.kw.min) / (CALC.kw.max - CALC.kw.min)) * 100;

  return (
    <div className="grid overflow-hidden rounded-[11px] bg-white shadow-card lg:grid-cols-[1fr_440px]">
      <div className="flex flex-col gap-7 p-5 sm:p-8 lg:p-[40px]">
        <Segmented
          label="1. Тип системы"
          options={SYSTEM_OPTIONS}
          value={system}
          onChange={(v) => {
            setSystem(v);
            if (v === "grid") setBattery("none");
            else if (battery === "none") setBattery("same");
          }}
        />

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={kwId} className="text-[15px] font-semibold leading-[20px] text-black">
              2. Мощность панелей
            </label>
            <span className="text-[20px] font-bold leading-[24px] text-black tnum">{kw} кВт</span>
          </div>
          <input
            id={kwId}
            type="range"
            min={CALC.kw.min}
            max={CALC.kw.max}
            step={1}
            value={kw}
            onChange={(e) => setKw(Number(e.target.value))}
            aria-valuetext={`${kw} кВт`}
            style={{ background: `linear-gradient(to right, #ffcc33 ${pct}%, #eef0f2 ${pct}%)` }}
            className="mt-4 h-[6px] w-full cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:size-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-brand [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-brand [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-soft"
          />
          <div className="mt-2 flex justify-between text-[13px] leading-[16px] text-sub tnum">
            <span>{CALC.kw.min} кВт</span>
            <span>{CALC.kw.max} кВт</span>
          </div>
        </div>

        <Segmented label="3. Размещение" options={MOUNT_OPTIONS} value={mount} onChange={setMount} />

        <Segmented
          label="4. Накопление энергии"
          options={BATTERY_OPTIONS}
          value={effectiveBattery}
          onChange={setBattery}
          disabled={(v) => (system === "grid" ? v !== "none" : system === "offgrid" && v === "none")}
        />

        <div>
          <label htmlFor={brandId} className="text-[15px] font-semibold leading-[20px] text-black">
            5. Оборудование
          </label>
          <Select id={brandId} className="mt-3" options={BRAND_OPTIONS} value={brand} onChange={(e) => setBrand(e.target.value)} />
        </div>

        <p className="flex items-start gap-3 rounded-[7px] bg-brand-light px-4 py-[12px] text-[13px] leading-[19px] text-black">
          <IconWarnTriangle className="mt-px shrink-0" />
          <span>
            {system === "grid"
              ? "Сетевая станция работает без аккумуляторов: при отключении сети она останавливается."
              : system === "offgrid"
                ? "Автономной станции нужен накопитель — без него она не обеспечит питание ночью."
                : "Гибридная станция с аккумуляторами даёт резерв при отключениях сети."}
          </span>
        </p>
      </div>

      <div aria-live="polite" className="flex flex-col bg-surface-2 p-5 sm:p-8 lg:p-[40px]">
        <p className="text-[14px] leading-[20px] text-sub">Предварительная стоимость проекта</p>
        <p className="mt-2 text-[34px] font-bold leading-[40px] text-black tnum lg:text-[38px] lg:leading-[44px]">{som(r.total)}</p>
        <p className="mt-1 text-[14px] leading-[20px] text-sub tnum">
          Ориентир: {som(r.total * CALC.range[0])} – {som(r.total * CALC.range[1])}
        </p>

        <dl className="mt-7 divide-y divide-line-3 border-y border-line-3">
          {[
            ["Панели", `${r.panels} × ${CALC.panelW} Вт ≈ ${kwFmt(r.panelKw)} кВт`],
            ["Инвертор", `≈ ${kw} кВт`],
            ["Накопитель", r.batteryKwh ? `≈ ${r.batteryKwh} кВт·ч` : "не предусмотрен"],
            ["Оборудование", brandLabel],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-[14px]">
              <dt className="text-[14px] leading-[20px] text-sub">{k}</dt>
              <dd className="text-right text-[15px] font-semibold leading-[20px] text-black tnum">{v}</dd>
            </div>
          ))}
        </dl>

        <RequestButton note={summary} className="mt-7 w-full">
          Получить подробное КП
        </RequestButton>
        <p className="mt-4 text-[12px] leading-[18px] text-sub">
          Расчёт предварительный и не является публичной офертой: он не учитывает все нагрузки, ограничения площадки, логистику и актуальные цены. Точную смету
          инженер подготовит после обследования объекта.
        </p>
      </div>
    </div>
  );
}
