import { requireShopOpen } from "@/lib/server";

/** Раздел интернет-магазина: пока магазин закрыт (SHOP_ENABLED=false) — на главную. */
export default async function ShopSegmentLayout({ children }: { children: React.ReactNode }) {
  await requireShopOpen();
  return children;
}
