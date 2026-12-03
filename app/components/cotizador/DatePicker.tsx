"use client";

// Selector de fecha con el mismo funcionamiento que el de la app de MiCert
// (src/components/ui/date-picker.tsx): botón con la fecha escrita, calendario
// en español con la semana desde el lunes, selector de mes y año, y los botones
// Borrar y Hoy. Aquí con estilos del sitio en lugar de Tailwind.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { formatLongDate, parseISODate, todayISO } from "../../lib/cotizador/quote";
import styles from "./datepicker.module.css";

const loadCalendar = () => import("./CalendarPanel");
const CalendarPanel = dynamic(loadCalendar, {
  ssr: false,
  loading: () => <div className={styles.loading} aria-hidden="true" />,
});

const POPOVER_GAP_PX = 6;
const VIEWPORT_MARGIN_PX = 8;

function toISO(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function CalendarIcon() {
  return (
    <svg className={styles.triggerIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
      <path d="M3 9.5h18M8 3v3M16 3v3M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </svg>
  );
}

type PopoverElement = HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void };

function supportsPopover(): boolean {
  return (
    typeof HTMLElement !== "undefined" &&
    typeof (HTMLElement.prototype as { showPopover?: unknown }).showPopover === "function"
  );
}

function usePopover() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<PopoverElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const closedAtRef = useRef(0);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const popover = popoverRef.current;
    if (!trigger || !popover) return;
    const rect = trigger.getBoundingClientRect();
    const height = popover.offsetHeight;
    const width = popover.offsetWidth;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < height + POPOVER_GAP_PX && rect.top > spaceBelow;
    const preferred = openUp ? rect.top - height - POPOVER_GAP_PX : rect.bottom + POPOVER_GAP_PX;
    const top = Math.max(VIEWPORT_MARGIN_PX, Math.min(preferred, window.innerHeight - height - VIEWPORT_MARGIN_PX));
    const left = Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.left), window.innerWidth - width - VIEWPORT_MARGIN_PX);
    setPosition({ top, left });
  }, []);

  const show = useCallback(() => {
    if (supportsPopover()) {
      try {
        popoverRef.current?.showPopover?.();
      } catch {
        /* ya abierto */
      }
    }
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    if (supportsPopover()) {
      try {
        popoverRef.current?.hidePopover?.();
      } catch {
        /* ya cerrado */
      }
    }
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  // El navegador cierra el popover con clic fuera o Esc: se sincroniza el estado.
  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover || !supportsPopover()) return;
    const onToggle = (event: Event) => {
      if ((event as Event & { newState?: string }).newState === "closed") setOpen(false);
    };
    popover.addEventListener("toggle", onToggle);
    return () => popover.removeEventListener("toggle", onToggle);
  }, []);

  // Respaldo sin Popover API.
  useEffect(() => {
    if (!open || supportsPopover()) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, hide]);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) closedAtRef.current = Date.now();
  }, [open]);

  // Con la Popover API, un clic fuera ya cerró el popover: se ignora la reapertura inmediata.
  const toggle = useCallback(() => {
    if (open) {
      hide();
      return;
    }
    if (Date.now() - closedAtRef.current < 200) return;
    show();
  }, [open, hide, show]);

  return { triggerRef, popoverRef, open, position, toggle, hide };
}

function Popover({
  popoverRef,
  open,
  position,
  children,
}: {
  popoverRef: React.RefObject<PopoverElement>;
  open: boolean;
  position: { top: number; left: number } | null;
  children: ReactNode;
}) {
  // Se decide tras montar para que el HTML del servidor y del cliente coincidan.
  const [canPopover, setCanPopover] = useState(false);
  useEffect(() => setCanPopover(supportsPopover()), []);
  const popoverAttr = canPopover ? { popover: "auto" } : {};
  return (
    <div
      ref={popoverRef}
      {...(popoverAttr as Record<string, string>)}
      role="dialog"
      aria-modal="false"
      aria-label="Calendario"
      className={styles.popover}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: open && position ? "visible" : "hidden",
        display: open ? "block" : "none",
      }}
    >
      {open ? children : null}
    </div>
  );
}

export type DatePickerProps = {
  id?: string;
  /** "AAAA-MM-DD" o vacío. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Fecha mínima, "AAAA-MM-DD". */
  min?: string;
  allowClear?: boolean;
  "aria-labelledby"?: string;
};

export default function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Selecciona una fecha",
  min,
  allowClear = true,
  ...aria
}: DatePickerProps) {
  const { triggerRef, popoverRef, open, position, toggle, hide } = usePopover();
  const selected = parseISODate(value) ?? undefined;
  const minDate = min ? parseISODate(min) ?? undefined : undefined;
  const [month, setMonth] = useState<Date>(selected ?? new Date());

  useEffect(() => {
    if (open) setMonth(parseISODate(value) ?? new Date());
  }, [open, value]);

  const label = selected ? formatLongDate(selected) : null;

  const pick = (next: string) => {
    onChange(next);
    hide();
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
        onPointerEnter={() => void loadCalendar()}
        onFocus={() => void loadCalendar()}
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        {...aria}
      >
        <CalendarIcon />
        <span className={label ? styles.triggerValue : styles.triggerPlaceholder}>{label ?? placeholder}</span>
      </button>
      <Popover popoverRef={popoverRef} open={open} position={position}>
        <CalendarPanel
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          minDate={minDate}
          onPick={(day) => pick(toISO(day))}
        />
        <div className={styles.footer}>
          {allowClear ? (
            <button type="button" className={styles.footerBtn} onClick={() => pick("")}>
              Borrar
            </button>
          ) : (
            <span />
          )}
          <button type="button" className={`${styles.footerBtn} ${styles.footerBtnBrand}`} onClick={() => pick(todayISO())}>
            Hoy
          </button>
        </div>
      </Popover>
    </>
  );
}
