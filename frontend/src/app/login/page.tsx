import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { siteFlags } from "@/lib/server";

export const metadata: Metadata = { title: "Вход" };

/** Пока интернет-магазин закрыт (SHOP_ENABLED=false), вход остаётся для сотрудников и клиентов с аккаунтом — без кабинета и регистрации. */
export default async function LoginPage() {
  const { shop } = await siteFlags();
  return (
    <AuthShell
      crumb="Вход"
      title={shop ? "Вход в личный кабинет" : "Вход"}
      subtitle={shop ? "История заказов, акты сверок и кешбэки" : undefined}
      footer={
        shop ? <p className="mx-auto mt-[16px] max-w-[360px] text-center text-[13px] leading-[18px] text-muted">Регистрация новых аккаунтов проходит через одобрение компании</p> : null
      }
    >
      <Suspense fallback={<Skeleton className="h-[220px] rounded-[10px]" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
