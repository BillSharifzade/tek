"use client";

import { ApiError } from "./api";
import { client } from "./client";

/** product — заявка на товар, пока интернет-магазин закрыт (вместо корзины) */
export type LeadKind = "service" | "feedback" | "question" | "project" | "consultation" | "product";

export interface LeadInput {
  kind: LeadKind;
  name: string;
  phone: string;
  email?: string;
  note?: string;
  service?: string;
  page?: string;
  /** поле-ловушка `<Honeypot />`: заполнено — заявка от робота, бэкенд её отбросит */
  website?: string;
}

/** Заявка с формы сайта → POST /leads: бэкенд сохраняет её и ставит в outbox — во «Входящие» портала ТЭК и в CRM. */
export async function sendLead(input: LeadInput): Promise<{ ok: true } | { ok: false; code?: string; message: string }> {
  try {
    await client.post("/leads", { ...input, page: input.page ?? (typeof window !== "undefined" ? window.location.pathname : undefined) });
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, code: e.code, message: e.message };
    return { ok: false, message: "Не удалось отправить заявку. Позвоните нам: +992 446 20 60 60" };
  }
}
