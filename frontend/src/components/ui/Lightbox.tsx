"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { useHydrated, useLockBody } from "@/lib/hooks";

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width={12} height={20} viewBox="0 0 12 20" fill="none" aria-hidden className={dir === "left" ? "rotate-180" : undefined}>
      <path d="m2 2 8 8-8 8" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ctrl = "flex items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-brand";

/**
 * Просмотр фото на весь экран (доработки R6: «при клике на фото оно должно увеличиваться»):
 * затемнение, фото целиком, стрелки и счётчик; ←/→ и свайп листают, Esc / клик мимо фото / «×» закрывают.
 */
export function Lightbox({ photos, index, onIndex, onClose, title }: { photos: string[]; index: number | null; onIndex: (i: number) => void; onClose: () => void; title: string }) {
  const hydrated = useHydrated();
  const open = index !== null && photos.length > 0;
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = photos.length;
  const i = index === null ? 0 : ((index % n) + n) % n;
  useLockBody(open);

  const keys = useRef({ i, n, onIndex, onClose });
  useEffect(() => {
    keys.current = { i, n, onIndex, onClose };
  });
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      if (e.key === "Escape") k.onClose();
      else if (e.key === "ArrowLeft" && k.n > 1) k.onIndex((k.i - 1 + k.n) % k.n);
      else if (e.key === "ArrowRight" && k.n > 1) k.onIndex((k.i + 1) % k.n);
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!hydrated || !open) return null;
  const go = (d: number) => onIndex((i + d + n) % n);

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex animate-fade-in flex-col bg-black/90"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — фото ${i + 1} из ${n}`}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const t = touch.current;
        touch.current = null;
        if (!t || n < 2) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const dy = e.changedTouches[0].clientY - t.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex h-[56px] shrink-0 items-center justify-between gap-4 pl-[20px] pr-[12px] text-white">
        <span className="text-[14px] leading-[20px] text-white/80 tnum">{n > 1 ? `${i + 1} / ${n}` : null}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Закрыть" className={cn(ctrl, "size-[40px]")}>
          <svg width={16} height={16} viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {/* клик по свободному месту вокруг фото закрывает просмотр */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-[12px] sm:px-[72px]" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* фото в натуральную величину, но не больше экрана — next/image с fill растянул бы рамку на всё поле */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={photos[i]} src={asset(photos[i])} alt={`${title} — фото ${i + 1}`} className="max-h-full max-w-full select-none rounded-[4px] object-contain" draggable={false} />
        {n > 1 ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Предыдущее фото" className={cn(ctrl, "absolute left-[12px] top-1/2 hidden size-[48px] -translate-y-1/2 sm:flex")}>
              <Chevron dir="left" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Следующее фото" className={cn(ctrl, "absolute right-[12px] top-1/2 hidden size-[48px] -translate-y-1/2 sm:flex")}>
              <Chevron dir="right" />
            </button>
          </>
        ) : null}
      </div>
      <div className="h-[24px] shrink-0 sm:h-[40px]" />
    </div>,
    document.body,
  );
}
