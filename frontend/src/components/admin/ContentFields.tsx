"use client";

import { ImageIcon, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { toast } from "@/store/toast";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { btnCls, errorMessage, fieldCls, labelCls } from "@/components/account/shared";

/** Подпись поля панели над контролом. */
export function FieldLabel({ label, hint, htmlFor, children, className }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelCls}>
        {label}
      </label>
      <div className="mt-[6px]">{children}</div>
      {hint ? <p className="mt-[4px] text-[13px] leading-[18px] text-muted">{hint}</p> : null}
    </div>
  );
}

/** Картинка: превью, ссылка (https://… или путь на сайте) или загрузка файла в хранилище (JPG, PNG, WebP, GIF до 20 МБ). */
export function ImageField({ label, value, onChange, id, className }: { label: string; value: string; onChange: (v: string) => void; id: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) return toast.error("Файл больше 20 МБ");
    setBusy(true);
    try {
      const f = await adminApi.uploadFile(file, "image");
      onChange(f.url);
      toast.success("Картинка загружена");
    } catch (e) {
      toast.error(errorMessage(e, "Не удалось загрузить картинку"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <FieldLabel label={label} htmlFor={id} className={className}>
      <div className="flex flex-wrap items-start gap-[12px]">
        <div className="flex size-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[7px] border border-line bg-surface">
          {value ? (
            // превью любого адреса (в том числе загруженного файла с адреса API) — next/image здесь не нужен
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(value)} alt="" className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-6 text-muted" aria-hidden />
          )}
        </div>
        <div className="flex min-w-[220px] flex-1 flex-col gap-[8px]">
          <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Ссылка https://… или загрузите файл" className={fieldCls} />
          <div className="flex flex-wrap gap-[8px]">
            <Button variant="secondary" size="sm" className={btnCls} loading={busy} onClick={() => fileRef.current?.click()}>
              Загрузить файл
            </Button>
            {value ? (
              <Button variant="outline" size="sm" className={btnCls} onClick={() => onChange("")}>
                Убрать
              </Button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) upload(f);
            }}
          />
        </div>
      </div>
    </FieldLabel>
  );
}

const removeBtn = "inline-flex size-[32px] shrink-0 items-center justify-center rounded-[6px] text-sub transition-colors hover:bg-btn hover:text-black";

const MAX_PHOTOS = 30;

/** Галерея (проект, новость): фото по одному — ссылкой или файлом, либо сразу несколько файлов «Загрузить фото». */
export function PhotoListField({ label, value, onChange, id }: { label: string; value: string[]; onChange: (v: string[]) => void; id: string }) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadMany = async (files: File[]) => {
    const room = MAX_PHOTOS - value.length;
    if (files.length > room) toast.error(`В галерее не больше ${MAX_PHOTOS} фото — загрузим первые ${Math.max(room, 0)}`);
    const big = files.filter((f) => f.size > 20 * 1024 * 1024);
    if (big.length) toast.error(`Больше 20 МБ, пропущены: ${big.map((f) => f.name).join(", ")}`);
    const queue = files.filter((f) => f.size <= 20 * 1024 * 1024).slice(0, Math.max(room, 0));
    if (!queue.length) return;
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const f of queue) urls.push((await adminApi.uploadFile(f, "image")).url);
    } catch (e) {
      toast.error(errorMessage(e, "Не удалось загрузить фото"));
    } finally {
      setBusy(false);
      if (urls.length) {
        // пустые строки («Добавить фото» без картинки) заменяем загруженными
        onChange([...value.filter((v) => v.trim()), ...urls]);
        toast.success(urls.length === 1 ? "Фото загружено" : `Загружено фото: ${urls.length}`);
      }
    }
  };
  return (
    <div>
      <p className={labelCls}>{label}</p>
      {value.length > 0 ? (
        <div className="mt-[8px] flex flex-col gap-[14px]">
          {value.map((p, i) => (
            <div key={i} className="flex items-start gap-[8px]">
              <ImageField id={`${id}-${i}`} label={`Фото ${i + 1}`} value={p} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} className="flex-1" />
              <button type="button" className={cn(removeBtn, "mt-[26px]")} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Убрать фото ${i + 1}`} title="Убрать фото">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-[10px] flex flex-wrap gap-[8px]">
        <Button variant="secondary" size="sm" className={btnCls} icon={<Upload className="size-4" aria-hidden />} loading={busy} disabled={value.length >= MAX_PHOTOS} onClick={() => fileRef.current?.click()}>
          Загрузить фото
        </Button>
        <Button variant="outline" size="sm" className={btnCls} icon={<Plus className="size-4" aria-hidden />} disabled={value.length >= MAX_PHOTOS} onClick={() => onChange([...value, ""])}>
          Добавить по ссылке
        </Button>
      </div>
      <p className="mt-[4px] text-[13px] leading-[18px] text-muted">Можно выбрать сразу несколько файлов (JPG, PNG, WebP, GIF до 20 МБ), до {MAX_PHOTOS} фото. На сайте фото открываются на весь экран.</p>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) uploadMany(files);
        }}
      />
    </div>
  );
}

/** Видео: несколько ссылок https://… — ролики YouTube встраиваются плеером, остальные — кнопкой «Смотреть видео». */
export function VideoListField({ value, onChange, id }: { value: string[]; onChange: (v: string[]) => void; id: string }) {
  const rows = value.length > 0 ? value : [""];
  const set = (i: number, v: string) => onChange(rows.map((x, j) => (j === i ? v : x)));
  return (
    <div>
      <label htmlFor={`${id}-0`} className={labelCls}>
        Видео
      </label>
      <div className="mt-[6px] flex flex-col gap-[8px]">
        {rows.map((v, i) => (
          <div key={i} className="flex items-center gap-[8px]">
            <Input id={`${id}-${i}`} value={v} onChange={(e) => set(i, e.target.value)} placeholder="https://www.youtube.com/watch?v=…" aria-label={`Видео ${i + 1}`} className={cn(fieldCls, "flex-1")} />
            {rows.length > 1 || v ? (
              <button type="button" className={removeBtn} onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Убрать видео ${i + 1}`} title="Убрать видео">
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <p className="mt-[4px] text-[13px] leading-[18px] text-muted">Ссылка https://… (YouTube и т. п.), до 20 видео</p>
      <Button variant="secondary" size="sm" className={cn(btnCls, "mt-[8px]")} icon={<Plus className="size-4" aria-hidden />} disabled={rows.length >= 20} onClick={() => onChange([...rows, ""])}>
        Добавить видео
      </Button>
    </div>
  );
}

export const MARKUP_HINT = "Абзацы — через пустую строку; «- » в начале строки — пункт списка, «1. » — нумерованный; «## » — подзаголовок; **жирный**; [текст](https://ссылка).";

/** Текст страницы в разметке панели (на сайт уходит готовый HTML без скриптов). */
export function MarkupField({ label, value, onChange, id, rows = 14, className }: { label: string; value: string; onChange: (v: string) => void; id: string; rows?: number; className?: string }) {
  return (
    <FieldLabel label={label} htmlFor={id} hint={MARKUP_HINT} className={className}>
      <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={rows} maxLength={50000} className={cn(fieldCls, "h-auto py-[8px] font-[inherit] leading-[22px]")} />
    </FieldLabel>
  );
}

/** «a, b; c» → ["a", "b", "c"] — для тегов, кодов товаров. */
export function splitList(v: string): string[] {
  return v
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}
