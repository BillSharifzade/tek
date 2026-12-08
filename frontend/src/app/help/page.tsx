import type { Metadata } from "next";
import { publicGet, safe, siteFlags } from "@/lib/server";
import { SITE } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { SectionTitle } from "@/components/content/PageHead";
import { Prose } from "@/components/content/Prose";
import { Steps } from "@/components/content/Blocks";
import type { CmsPage } from "@/components/content/types";

export async function generateMetadata(): Promise<Metadata> {
  const { shop } = await siteFlags();
  return {
    title: "Как купить?",
    description: shop
      ? "Как купить в ТЭК: поиск товара, корзина и смета, оформление заказа, персональные цены и кешбэк."
      : "Как купить в ТЭК: поиск товара в каталоге, заявка менеджеру, согласование и доставка заказа.",
  };
}

const STEPS = [
  { title: "Найдите товар", text: "В каталоге или поиском по коду, наименованию и бренду." },
  { title: "Добавьте в корзину", text: "Укажите количество, сохраните смету в Excel или поделитесь корзиной." },
  { title: "Оформите заказ", text: "Выберите доставку или самовывоз и удобный способ оплаты." },
  { title: "Получите заказ", text: "Менеджер подтвердит заказ, доставим за 1 рабочий день." },
];

/** Пока интернет-магазин закрыт (SHOP_ENABLED=false): заказ — через заявку менеджеру, без корзины и оформления на сайте. */
const STEPS_NO_SHOP = [
  STEPS[0],
  { title: "Оставьте заявку", text: "Нажмите «Оставить заявку» на странице товара или позвоните нам." },
  { title: "Согласуйте заказ", text: "Менеджер уточнит наличие, цену, доставку и способ оплаты." },
  STEPS[3],
];

/**
 * Текст страницы «help» из базы (в панели не правится) без разделов про оформление заказа на сайте и регистрацию —
 * пока магазин закрыт, они вводят в заблуждение; остальные разделы (возврат и т. п.) остаются.
 */
function withoutShopSections(html: string): string {
  return html
    .split(/(?=<h3[\s>])/i)
    .filter((part) => !/^<h3[^>]*>\s*(Как оформить заказ|Регистрация)\s*<\/h3>/i.test(part))
    .join("");
}

export default async function HowToBuyPage() {
  const [help, { shop }] = await Promise.all([safe(publicGet<CmsPage | null>("/content/pages/help", undefined, 300), null), siteFlags()]);
  return (
    <section className="mt-[40px] md:mt-[56px]">
      <SectionTitle>Как купить?</SectionTitle>
      <Steps items={shop ? STEPS : STEPS_NO_SHOP} className="mt-[28px] md:mt-[40px]" />
      <div className="mt-[40px] grid grid-cols-1 gap-[24px] md:mt-[56px] lg:grid-cols-[minmax(0,1fr)_417px] lg:gap-[60px]">
        {help ? <Prose html={shop ? help.body_html : withoutShopSections(help.body_html)} /> : <div />}
        {shop ? (
          <div className="self-start rounded-[11px] bg-brand px-[24px] py-[28px] shadow-[0_2px_8px_2px_rgba(0,0,0,0.13)] md:px-[34px]">
            <h3 className="text-[20px] font-bold leading-[26px]">Персональные цены и кешбэк</h3>
            <p className="mt-[10px] text-[15px] leading-[23px] text-black">
              Зарегистрируйтесь — после одобрения менеджер назначит индивидуальную скидку, а с каждого заказа будут начисляться бонусы.
            </p>
            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <ButtonLink href="/register" variant="dark" className="px-[24px]">
                Зарегистрироваться
              </ButtonLink>
              <ButtonLink href="/login" variant="secondary" className="bg-white px-[24px] hover:bg-btn">
                Войти
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="self-start rounded-[11px] bg-brand px-[24px] py-[28px] shadow-[0_2px_8px_2px_rgba(0,0,0,0.13)] md:px-[34px]">
            <h3 className="text-[20px] font-bold leading-[26px]">Поможем с заказом</h3>
            <p className="mt-[10px] text-[15px] leading-[23px] text-black">Позвоните или оставьте заявку — менеджер подберёт товар и рассчитает стоимость.</p>
            <div className="mt-[20px] flex flex-wrap gap-[10px]">
              <a
                href={SITE.phoneHref}
                className="inline-flex h-[44px] items-center justify-center whitespace-nowrap rounded-[6px] bg-black px-[24px] text-[14px] font-medium leading-[15px] text-white transition-colors hover:bg-g333 tnum"
              >
                {SITE.phone}
              </a>
              <ButtonLink href="/contacts#feedback" variant="secondary" className="bg-white px-[24px] hover:bg-btn">
                Оставить заявку
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
