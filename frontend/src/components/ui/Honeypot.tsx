/**
 * Поле-ловушка для роботов (`website`): людям не видно, недоступно с клавиатуры и скрыто от экранных чтецов,
 * а боты заполняют все поля подряд — такую заявку бэкенд молча отбрасывает (и в портал ТЭК она не уходит).
 */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[10000px] top-0 h-px w-px overflow-hidden opacity-0">
      <label>
        Сайт компании
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** Значение ловушки из отправленной формы: пусто у людей. */
export function honeypotValue(form: HTMLFormElement): string | undefined {
  const el = form.elements.namedItem("website");
  return el instanceof HTMLInputElement && el.value.trim() ? el.value : undefined;
}
