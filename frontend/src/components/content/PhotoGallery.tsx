"use client";

import { useState } from "react";
import { ImageBox } from "@/components/ui/ImageBox";
import { Lightbox } from "@/components/ui/Lightbox";

/** Сетка фото (проект, новость): клик открывает фото на весь экран с листанием (доработки R6). */
export function PhotoGallery({ photos, title }: { photos: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="grid grid-cols-2 gap-[12px] md:grid-cols-3 md:gap-[20px]">
        {photos.map((src, i) => (
          <li key={`${src}-${i}`}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Открыть фото ${i + 1}`}
              className="block h-[140px] w-full cursor-zoom-in overflow-hidden rounded-[10px] transition-opacity hover:opacity-90 md:h-[200px]"
            >
              <ImageBox src={src} alt={`${title} — фото ${i + 1}`} fit="cover" sizes="(max-width: 768px) 50vw, 280px" className="h-full w-full" rounded="rounded-none" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={title} />
    </>
  );
}
