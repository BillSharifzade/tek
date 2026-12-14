"use client";

import { useId, useState } from "react";
import { create } from "zustand";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Honeypot, honeypotValue } from "@/components/ui/Honeypot";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { qty as fmtQty } from "@/lib/format";
import { sendLead } from "@/lib/leads";
import { isValidPhone, PHONE_ERROR, phoneForField, phoneInputProps } from "@/lib/phone";
import { SITE } from "@/lib/site";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toast";

/**
 * Заявка на товар, пока интернет-магазин закрыт (SHOP_ENABLED=false): «Запросить» в карточке и подсказках поиска,
 * «Оставить заявку» на странице товара открывают одно окно (оно смонтировано в корневом layout) —
 * Имя, Телефон, Примечание с товаром, кодом и количеством → POST /leads (kind `product`) → менеджер.
 */

export interface ProductRequestItem {
  slug: string;
  name: string;
  /** код (артикул) товара */
  code: string;
  qty: number;
  unit: string;
}

interface RequestState {
  item: ProductRequestItem | null;
  /** номер открытия: форма собирается заново, примечание — под новый товар */
  seq: number;
  /** имя и телефон из прошлой заявки — не вводить их для каждого товара заново */
  contact: { name: string; phone: string } | null;
}

const useRequest = create<RequestState>(() => ({ item: null, seq: 0, contact: null }));

export function requestProduct(item: ProductRequestItem) {
  useRequest.setState((s) => ({ item, seq: s.seq + 1 }));
}

function closeRequest() {
  useRequest.setState({ item: null });
}

function noteFor(item: ProductRequestItem): string {
  return [`Товар: ${item.name}`, `Код: ${item.code}`, `Количество: ${fmtQty(item.qty)} ${item.unit}`].join("\n");
}

/** Поле формы «Оставьте заявку» (Figma 10972:2084): 36px, белое, рамка #E5E5E5, r7, плейсхолдер 14px #666 — как на услугах и в контактах. */
const field =
  "block w-full rounded-[7px] border bg-white px-[13px] text-[14px] leading-[20px] text-black outline-none transition-colors placeholder:text-sub hover:border-outline focus:border-outline-hover";

function RequestForm({ item }: { item: ProductRequestItem }) {
  const uid = useId();
  const user = useAuth((s) => s.user);
  const remembered = useRequest((s) => s.contact);
  const [name, setName] = useState(() => remembered?.name ?? (user ? `${user.first_name} ${user.last_name}`.trim() : ""));
  const [phone, setPhone] = useState(() => remembered?.phone ?? phoneForField(user?.phone));
  const [note, setNote] = useState(() => noteFor(item));
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Укажите имя";
    if (!isValidPhone(phone)) next.phone = PHONE_ERROR;
    setErrors(next);
    if (next.name || next.phone) return;
    const website = honeypotValue(e.currentTarget as HTMLFormElement);
    setBusy(true);
    // service — название товара: в портал ТЭК уходит как запрос цены с товаром в поле `product`
    const r = await sendLead({ kind: "product", name: name.trim(), phone: phone.trim(), note: note.trim(), service: item.name, page: asset(`/product/${item.slug}`), website });
    setBusy(false);
    if (!r.ok) {
      toast.error(r.message);
      return;
    }
    useRequest.setState({ contact: { name: name.trim(), phone: phone.trim() }, item: null });
    toast.success("Заявка отправлена. Менеджер свяжется с вами");
  };

  const err = (msg?: string) =>
    msg ? (
      <p className="mt-[4px] text-[13px] leading-[16px] text-sale-text" role="alert">
        {msg}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate aria-label="Заявка на товар">
      <Honeypot />
      <p className="text-[14px] leading-[20px] text-g333">Менеджер свяжется с вами, уточнит наличие, цену и сроки доставки.</p>
      <div className="mt-[18px] flex flex-col gap-[13px]">
        <div>
          <label htmlFor={`${uid}-name`} className="sr-only">
            Имя
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
            }}
            placeholder="Имя"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            className={cn(field, "h-[36px]", errors.name ? "border-sale hover:border-sale" : "border-line")}
          />
          {err(errors.name)}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="sr-only">
            Телефон
          </label>
          <input
            id={`${uid}-phone`}
            {...phoneInputProps(phone, (v) => {
              setPhone(v);
              if (errors.phone && isValidPhone(v)) setErrors((x) => ({ ...x, phone: undefined }));
            })}
            placeholder="Телефон"
            aria-invalid={Boolean(errors.phone)}
            className={cn(field, "h-[36px]", errors.phone ? "border-sale hover:border-sale" : "border-line")}
          />
          {err(errors.phone)}
        </div>
        <div>
          <label htmlFor={`${uid}-note`} className="sr-only">
            Примечание
          </label>
          <textarea
            id={`${uid}-note`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Примечание"
            rows={4}
            maxLength={4000}
            className={cn(field, "min-h-[104px] resize-y border-line py-[8px]")}
          />
        </div>
      </div>
      <div className="mt-[22px] flex flex-col gap-[14px] sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
          Отправить заявку
        </Button>
        <p className="text-[14px] leading-[20px] text-sub">
          или позвоните{" "}
          <a href={SITE.phoneHref} className="whitespace-nowrap font-medium text-black tnum link-hover">
            {SITE.phone}
          </a>
        </p>
      </div>
    </form>
  );
}

/** Окно заявки на товар — одно на страницу (корневой layout при закрытом магазине). */
export function ProductRequestDialog() {
  const item = useRequest((s) => s.item);
  const seq = useRequest((s) => s.seq);
  return (
    <Modal open={item !== null} onClose={closeRequest} title="Заявка на товар" size="sm">
      {item ? <RequestForm key={seq} item={item} /> : null}
    </Modal>
  );
}
