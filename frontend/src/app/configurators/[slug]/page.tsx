import { notFound, redirect } from "next/navigation";
import { optional, publicGet } from "@/lib/server";
import type { ConfiguratorItem } from "@/components/content/types";

type Params = Promise<{ slug: string }>;

/**
 * Старые адреса /configurators/{slug} (баннер на главной, ссылки из поиска): конфигураторы — онлайн-конфигураторы
 * DKC по ссылкам клиента, поэтому страница сразу ведёт на конфигуратор.
 */
export default async function ConfiguratorPage({ params }: { params: Params }) {
  const { slug } = await params;
  const all = await optional(publicGet<ConfiguratorItem[]>("/content/configurators", undefined, 300));
  const item = all?.find((c) => c.slug === slug);
  if (!item || !/^https?:\/\//.test(item.url)) notFound();
  redirect(item.url);
}
