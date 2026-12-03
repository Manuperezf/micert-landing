"use client";

// Calendario del selector de fecha. Se carga solo al abrir el selector.

import { DayPicker, type DayPickerProps } from "react-day-picker";
import { es } from "react-day-picker/locale";
import styles from "./datepicker.module.css";

const START_MONTH = new Date(2000, 0, 1);
const END_MONTH = new Date(new Date().getFullYear() + 5, 11, 31);
const WEEKDAY_LETTERS = ["D", "L", "M", "X", "J", "V", "S"] as const;

const classNames: DayPickerProps["classNames"] = {
  root: styles.root,
  months: styles.months,
  month: styles.month,
  month_caption: styles.caption,
  caption_label: styles.captionLabel,
  dropdowns: styles.dropdowns,
  dropdown_root: styles.dropdownRoot,
  dropdown: styles.dropdown,
  nav: styles.nav,
  button_previous: styles.navBtn,
  button_next: styles.navBtn,
  month_grid: styles.grid,
  weekdays: styles.weekdays,
  weekday: styles.weekday,
  week: styles.week,
  day: styles.day,
  day_button: styles.dayButton,
  today: styles.today,
  outside: styles.outside,
  disabled: styles.disabled,
  selected: styles.selected,
  hidden: styles.hidden,
};

function Chevron({ orientation }: { orientation?: "up" | "down" | "left" | "right" }) {
  const d =
    orientation === "left" ? "M15 6l-6 6 6 6" : orientation === "right" ? "M9 6l6 6-6 6" : "M6 9l6 6 6-6";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export type CalendarPanelProps = {
  month: Date;
  onMonthChange: (month: Date) => void;
  selected: Date | undefined;
  minDate: Date | undefined;
  onPick: (day: Date) => void;
};

export default function CalendarPanel({ month, onMonthChange, selected, minDate, onPick }: CalendarPanelProps) {
  return (
    <DayPicker
      mode="single"
      locale={es}
      weekStartsOn={1}
      captionLayout="dropdown"
      startMonth={START_MONTH}
      endMonth={END_MONTH}
      showOutsideDays
      fixedWeeks
      autoFocus
      month={month}
      onMonthChange={onMonthChange}
      selected={selected}
      disabled={minDate ? { before: minDate } : undefined}
      onDayClick={(day, modifiers) => {
        if (modifiers.disabled) return;
        onPick(day);
      }}
      classNames={classNames}
      components={{ Chevron }}
      formatters={{ formatWeekdayName: (date) => WEEKDAY_LETTERS[date.getDay()] }}
    />
  );
}
