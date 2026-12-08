import { SolarNav } from "@/components/solar/SolarNav";

/** Раздел «Солнечная энергетика · TEC Solar»: шапка и подвал сайта — из корневого layout, здесь только навигация раздела. */
export default function SolarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-[93px]">
      <SolarNav />
      {children}
    </div>
  );
}
