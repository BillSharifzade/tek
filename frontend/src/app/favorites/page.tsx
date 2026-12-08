import type { Metadata } from "next";
import { catalogClosed } from "@/lib/server";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FavoritesView } from "@/components/account/FavoritesView";
import { CATALOG_SOON_METADATA, CatalogSoon } from "@/components/catalog/CatalogSoon";

export async function generateMetadata(): Promise<Metadata> {
  return (await catalogClosed()) ? CATALOG_SOON_METADATA : { title: "Избранное", robots: { index: false } };
}

/** Избранное без входа: гость видит товары, сохранённые в браузере (после входа они переносятся в аккаунт). */
export default async function GuestFavoritesPage() {
  if (await catalogClosed()) return <CatalogSoon />;
  return (
    <div className="bg-page pb-[80px]">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Избранное" }]} className="pt-[43px]" />
        <div className="mt-[30px] sm:mt-[40px]">
          <FavoritesView />
        </div>
      </div>
    </div>
  );
}
