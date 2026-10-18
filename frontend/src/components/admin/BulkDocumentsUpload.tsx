"use client";

import { FolderOpen, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/cn";
import { toast } from "@/store/toast";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { CardTitle, btnCls, errorMessage, fieldCls } from "@/components/account/shared";

const ACCEPT = [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".doc", ".docx", ".xls", ".xlsx", ".dwg", ".dxf", ".zip", ".rar", ".7z"];
const MAX_BYTES = 20 * 1024 * 1024;
/** сколько файлов грузится одновременно */
const PARALLEL = 3;

type Status = "wait" | "busy" | "done" | "reused" | "error";

interface Item {
  key: number;
  file: File;
  codes: string;
  title: string;
  status: Status;
  message?: string;
}

/**
 * «200189 Сертификат соответствия.pdf» → коды «200189», название «Сертификат соответствия».
 * Код — до первого пробела или «_»; несколько кодов — через запятую («200189,200190 Паспорт.pdf»).
 * Первое слово без цифр — не код («Каталог DKC 2026.pdf» — документ без товара).
 */
export function parseDocName(name: string, byCode: boolean): { codes: string; title: string } {
  const stem = name.replace(/\.[^.]+$/, "").trim();
  if (!byCode) return { codes: "", title: stem };
  const m = stem.match(/^([^\s_]+)[\s_]*(?:[-–—][\s_]*)?(.*)$/);
  if (!m || !/\d/.test(m[1])) return { codes: "", title: stem };
  const codes = m[1]
    .split(/[,;+]/)
    .map((c) => c.trim())
    .filter(Boolean)
    .join(", ");
  return { codes, title: m[2].trim() || stem };
}

const STATUS_LABEL: Record<Status, string> = { wait: "ожидает", busy: "загружается…", done: "загружен", reused: "уже был — привязан", error: "ошибка" };

/**
 * Массовая загрузка документов в библиотеку: много файлов или целая папка за раз, привязка к товарам — по коду
 * в начале имени файла. Перед загрузкой коды и название можно поправить в таблице; файл, который уже есть
 * в библиотеке (то же имя и содержимое), не дублируется — привязывается к товарам.
 */
export function BulkDocumentsUpload({ onDone }: { onDone: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [byCode, setByCode] = useState(true);
  const [running, setRunning] = useState(false);
  const [drag, setDrag] = useState(false);
  const [skipped, setSkipped] = useState(0);
  const seq = useRef(0);
  const filesRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);

  const add = (list: FileList | File[]) => {
    const all = Array.from(list);
    const ok = all.filter((f) => ACCEPT.some((ext) => f.name.toLowerCase().endsWith(ext)));
    setSkipped((s) => s + all.length - ok.length);
    setItems((prev) => [
      ...prev,
      ...ok
        .filter((f) => !prev.some((p) => p.file.name === f.name && p.file.size === f.size))
        .map((file) => {
          const big = file.size > MAX_BYTES;
          return { key: seq.current++, file, ...parseDocName(file.name, byCode), status: big ? "error" : "wait", message: big ? "Файл больше 20 МБ" : undefined } satisfies Item;
        }),
    ]);
  };

  const patch = (key: number, p: Partial<Item>) => setItems((prev) => prev.map((it) => (it.key === key ? { ...it, ...p } : it)));

  const toggleByCode = (on: boolean) => {
    setByCode(on);
    setItems((prev) => prev.map((it) => (it.status === "wait" || it.status === "error" ? { ...it, ...parseDocName(it.file.name, on) } : it)));
  };

  const todo = items.filter((it) => (it.status === "wait" || it.status === "error") && it.file.size <= MAX_BYTES);
  const counts = items.reduce((c, it) => ({ ...c, [it.status]: (c[it.status] ?? 0) + 1 }), {} as Partial<Record<Status, number>>);

  const run = async () => {
    if (todo.length === 0) return;
    setRunning(true);
    const queue = [...todo];
    let done = 0;
    let reused = 0;
    let failed = 0;
    const worker = async () => {
      for (let it = queue.shift(); it; it = queue.shift()) {
        patch(it.key, { status: "busy", message: undefined });
        try {
          const d = await adminApi.createDocument({ file: it.file, title: it.title.trim() || undefined, codes: it.codes.trim() || undefined });
          const where = d.products ? ` · товаров: ${d.products}` : " · без товаров";
          patch(it.key, { status: d.reused ? "reused" : "done", message: `#${d.id}${where}` });
          if (d.reused) reused++;
          else done++;
        } catch (e) {
          failed++;
          patch(it.key, { status: "error", message: errorMessage(e, "Не удалось загрузить") });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, queue.length) }, worker));
    setRunning(false);
    onDone();
    const parts = [`загружено: ${done}`, reused ? `уже были: ${reused}` : "", failed ? `с ошибкой: ${failed}` : ""].filter(Boolean).join(", ");
    if (failed) toast.error(`Документы: ${parts}`);
    else toast.success(`Документы: ${parts}`);
  };

  const pick = (input: HTMLInputElement | null) => input?.click();

  return (
    <div>
      <CardTitle>Массовая загрузка</CardTitle>
      <div className="mt-[14px] max-w-[860px] text-[14px] leading-[21px] text-g333">
        <p>
          Выберите сразу много файлов или целую папку. Имя файла — <b>код товара</b>, пробел или «_», затем название документа:{" "}
          <span className="whitespace-nowrap rounded-[4px] bg-surface-2 px-[6px] font-mono text-[13px]">200189 Сертификат соответствия.pdf</span>. Один документ для нескольких товаров —
          коды через запятую: <span className="whitespace-nowrap rounded-[4px] bg-surface-2 px-[6px] font-mono text-[13px]">200189,200190 Паспорт.pdf</span>.
        </p>
        <p className="mt-[6px] text-[#555]">
          Вид документа определяется по названию (Сертификат, Декларация, Паспорт / Инструкция, Чертёж, Каталог). Повторная загрузка того же файла не создаёт копию — он только
          привязывается к товарам. Для документа на сотни товаров: загрузите его один раз и вставьте список кодов в «Изменить» (карандаш в таблице выше) или укажите «#номер» в столбце
          «Документы» при импорте Excel.
        </p>
      </div>

      <Checkbox className="mt-[14px]" checked={byCode} onChange={(e) => toggleByCode(e.target.checked)} disabled={running} label="Код товара — в начале имени файла" />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!running) add(e.dataTransfer.files);
        }}
        className={cn(
          "mt-[14px] flex flex-col items-center justify-center gap-[12px] rounded-[7px] border border-dashed px-[16px] py-[22px] text-center transition-colors",
          drag ? "border-outline-hover bg-surface-2" : "border-line-3",
        )}
      >
        <p className="text-[14px] leading-[20px] text-[#555]">Перетащите файлы сюда или</p>
        <div className="flex flex-wrap justify-center gap-[10px]">
          <Button variant="secondary" size="sm" className={btnCls} onClick={() => pick(filesRef.current)} disabled={running} icon={<Upload className="size-4" aria-hidden />}>
            Выбрать файлы
          </Button>
          <Button variant="secondary" size="sm" className={btnCls} onClick={() => pick(dirRef.current)} disabled={running} icon={<FolderOpen className="size-4" aria-hidden />}>
            Выбрать папку
          </Button>
        </div>
        <p className="text-[13px] leading-[18px] text-[#555]">PDF, JPG, PNG, DOC(X), XLS(X), DWG, DXF, ZIP, RAR, 7Z — до 20 МБ каждый</p>
        <input
          ref={filesRef}
          type="file"
          multiple
          accept={ACCEPT.join(",")}
          hidden
          aria-label="Файлы документов"
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={dirRef}
          type="file"
          multiple
          hidden
          aria-label="Папка с документами"
          {...{ webkitdirectory: "" }}
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {skipped > 0 ? <p className="mt-[10px] text-[13px] leading-[18px] text-[#555]">Пропущено файлов другого формата: {skipped}</p> : null}

      {items.length > 0 ? (
        <>
          <div className="mt-[16px] max-h-[460px] overflow-auto rounded-[7px] border border-line">
            <table className="w-full min-w-[720px] text-left text-[14px] leading-[18px]">
              <thead className="sticky top-0 z-10 bg-surface-2 text-[13px] text-[#555]">
                <tr>
                  <th className="px-[12px] py-[9px] font-medium">Файл</th>
                  <th className="w-[170px] px-[8px] py-[9px] font-medium">Коды товаров</th>
                  <th className="px-[8px] py-[9px] font-medium">Название</th>
                  <th className="w-[200px] px-[8px] py-[9px] font-medium">Статус</th>
                  <th className="w-[44px]" />
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const editable = !running && (it.status === "wait" || it.status === "error");
                  return (
                    <tr key={it.key} className="border-t border-line align-middle">
                      <td className="max-w-[260px] truncate px-[12px] py-[6px] text-[#555]" title={it.file.name}>
                        {it.file.name}
                      </td>
                      <td className="px-[8px] py-[6px]">
                        {editable ? (
                          <Input value={it.codes} onChange={(e) => patch(it.key, { codes: e.target.value })} placeholder="без товара" aria-label={`Коды товаров: ${it.file.name}`} className={cn(fieldCls, "h-[30px] w-full tnum")} />
                        ) : (
                          <span className="tnum">{it.codes || "—"}</span>
                        )}
                      </td>
                      <td className="px-[8px] py-[6px]">
                        {editable ? (
                          <Input value={it.title} onChange={(e) => patch(it.key, { title: e.target.value })} maxLength={300} aria-label={`Название: ${it.file.name}`} className={cn(fieldCls, "h-[30px] w-full")} />
                        ) : (
                          <span className="line-clamp-2">{it.title}</span>
                        )}
                      </td>
                      <td className={cn("px-[8px] py-[6px] text-[13px]", it.status === "error" ? "text-sale" : it.status === "done" || it.status === "reused" ? "text-black" : "text-[#555]")}>
                        {STATUS_LABEL[it.status]}
                        {it.message ? <span className="block text-[12px] leading-[16px]">{it.message}</span> : null}
                      </td>
                      <td className="pr-[8px] text-right">
                        {!running && it.status !== "busy" ? (
                          <button
                            type="button"
                            onClick={() => setItems((prev) => prev.filter((x) => x.key !== it.key))}
                            className="inline-flex size-[28px] items-center justify-center rounded-[6px] text-sub transition-colors hover:bg-btn hover:text-black"
                            aria-label={`Убрать из списка: ${it.file.name}`}
                            title="Убрать из списка"
                          >
                            <X className="size-4" />
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-[14px] flex flex-wrap items-center gap-[10px]">
            <Button className={btnCls} onClick={run} loading={running} disabled={todo.length === 0} icon={<Upload className="size-4" aria-hidden />}>
              {todo.length > 0 ? `Загрузить (${todo.length})` : "Загрузить"}
            </Button>
            <Button
              variant="outline"
              className={btnCls}
              disabled={running}
              onClick={() => {
                setItems((prev) => prev.filter((it) => it.status === "wait" || it.status === "error"));
                setSkipped(0);
              }}
            >
              Убрать загруженные
            </Button>
            <Button
              variant="outline"
              className={btnCls}
              disabled={running}
              onClick={() => {
                setItems([]);
                setSkipped(0);
              }}
            >
              Очистить список
            </Button>
            <span className="text-[14px] leading-[20px] text-[#555] tnum">
              Всего: {items.length}
              {counts.done ? ` · загружено: ${counts.done}` : ""}
              {counts.reused ? ` · уже были: ${counts.reused}` : ""}
              {counts.error ? ` · ошибок: ${counts.error}` : ""}
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
