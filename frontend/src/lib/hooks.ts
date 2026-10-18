"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const subscribeNoop = () => () => {};

/** true only after hydration on the client (false during SSR and the first client render). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/**
 * Клик / касание вне `ref`. Прокрутка страницы окно не закрывает: нажатие на полосу прокрутки (mousedown по ней
 * приходит на <html>) пропускаем, а пальцем считается только касание без сдвига.
 */
export function useClickOutside<T extends HTMLElement>(ref: RefObject<T | null>, onOutside: () => void, enabled = true) {
  const cb = useRef(onOutside);
  useEffect(() => {
    cb.current = onOutside;
  });
  useEffect(() => {
    if (!enabled) return;
    const outside = (target: EventTarget | null) => {
      const el = ref.current;
      return !!el && target instanceof Node && !el.contains(target);
    };
    const onMouse = (e: MouseEvent) => {
      const root = document.documentElement;
      if (e.clientX >= root.clientWidth || e.clientY >= root.clientHeight) return;
      if (outside(e.target)) cb.current();
    };
    let touch: { x: number; y: number; target: EventTarget | null } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      touch = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, target: e.target } : null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (touch && t && Math.abs(t.clientX - touch.x) < 10 && Math.abs(t.clientY - touch.y) < 10 && outside(touch.target)) cb.current();
      touch = null;
    };
    document.addEventListener("mousedown", onMouse);
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onMouse);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [ref, enabled]);
}

export function useEscape(onEscape: () => void, enabled = true) {
  const cb = useRef(onEscape);
  useEffect(() => {
    cb.current = onEscape;
  });
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") cb.current();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [enabled]);
}

export function useLockBody(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
