"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, formatRupiahInput, parseRupiahInput } from "../../lib/format";

/* ============================================================================
   1. CustomSelect: TenderMate architectural dropdown with keyboard navigation
   ============================================================================ */

export interface SelectOption {
  value: string;
  label: string;
}

export interface CustomSelectProps {
  id?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  dropUp?: boolean;
}

export function CustomSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Pilih opsi",
  ariaLabel,
  className = "",
  dropUp = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      const idx = Math.max(
        0,
        options.findIndex((o) => o.value === value)
      );
      setFocusedIndex(idx);
      setOpen(true);
      return;
    }

    if (!open) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const target = options[focusedIndex];
      if (target) {
        onChange(target.value);
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={`tm-popover-anchor ${className}`.trim()}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        className="tm-control-trigger"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) {
              setFocusedIndex(
                Math.max(
                  0,
                  options.findIndex((o) => o.value === value)
                )
              );
            }
            return next;
          });
        }}
        onKeyDown={handleKeyDown}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={15} className="tm-control-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="tm-popover-panel" data-drop-up={dropUp ? "true" : undefined}>
          <ul id={listboxId} role="listbox" className="tm-select-list tm-scroll-pane">
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-focused={idx === focusedIndex ? "true" : "false"}
                    className="tm-select-option"
                    onMouseEnter={() => setFocusedIndex(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={14} color="var(--tm-primary-600)" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. DatePicker: TenderMate custom Indonesian calendar picker (YYYY-MM-DD)
   ============================================================================ */

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  uncertain?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pilih tanggal",
  uncertain = false,
}: DatePickerProps) {
  const parsed = useMemo(() => parseIsoDate(value), [value]);
  const initialDate = parsed ?? new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const gridStart = new Date(viewYear, viewMonth, 1 - startOffset);

    const days: { date: Date; iso: string; outside: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const current = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      days.push({
        date: current,
        iso: toIsoDate(current),
        outside: current.getMonth() !== viewMonth,
      });
    }
    return days;
  }, [viewYear, viewMonth]);

  const todayIso = toIsoDate(new Date());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div ref={containerRef} className="tm-popover-anchor">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-uncertain={uncertain ? "true" : "false"}
        className="tm-control-trigger tm-tabular"
        onClick={() => {
          if (!open && parsed) {
            setViewYear(parsed.getFullYear());
            setViewMonth(parsed.getMonth());
          }
          setOpen((prev) => !prev);
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <Calendar
            size={15}
            color={uncertain ? "var(--tm-warning-text)" : "var(--tm-text-secondary)"}
            aria-hidden="true"
          />
          <span>{parsed ? formatDate(parsed) : placeholder}</span>
        </span>
        <ChevronDown size={15} className="tm-control-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div role="dialog" aria-label="Pilih tanggal" className="tm-popover-panel tm-cal-panel">
          <div className="tm-cal-header">
            <button
              type="button"
              className="tm-btn tm-btn-ghost tm-btn-icon"
              onClick={prevMonth}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className="tm-cal-month">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              className="tm-btn tm-btn-ghost tm-btn-icon"
              onClick={nextMonth}
              aria-label="Bulan berikutnya"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="tm-cal-weekdays">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="tm-cal-grid">
            {calendarDays.map((item) => (
              <button
                key={item.iso}
                type="button"
                className="tm-cal-day"
                data-outside={item.outside ? "true" : "false"}
                data-today={item.iso === todayIso ? "true" : "false"}
                data-selected={item.iso === value ? "true" : "false"}
                onClick={() => {
                  onChange(item.iso);
                  setOpen(false);
                }}
              >
                {item.date.getDate()}
              </button>
            ))}
          </div>

          <div className="tm-cal-footer">
            <button
              type="button"
              className="tm-btn tm-btn-ghost tm-btn-sm"
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
            >
              Hari ini
            </button>
            <button
              type="button"
              className="tm-btn tm-btn-ghost tm-btn-sm"
              onClick={() => setOpen(false)}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. Checkbox: TenderMate architectural checkbox
   ============================================================================ */

export interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function Checkbox({ id, checked, onChange, label, description }: CheckboxProps) {
  return (
    <label htmlFor={id} className="tm-checkbox-label">
      <input
        id={id}
        type="checkbox"
        className="tm-sr-only tm-checkbox-input"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="tm-checkbox-box" aria-hidden="true">
        {checked && <Check size={13} strokeWidth={2.5} />}
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--tm-text-primary)" }}>
          {label}
        </span>
        {description && (
          <span style={{ fontSize: 12.5, color: "var(--tm-text-secondary)" }}>{description}</span>
        )}
      </span>
    </label>
  );
}

/* ============================================================================
   4. ToggleSwitch: TenderMate signature switch control
   ============================================================================ */

export interface ToggleSwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  ariaLabel?: string;
}

export function ToggleSwitch({
  id,
  checked,
  onChange,
  label,
  ariaLabel,
}: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? label}
      className="tm-switch-btn"
      onClick={() => onChange(!checked)}
    >
      <span className="tm-switch-track" aria-hidden="true">
        <span className="tm-switch-thumb" />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
}

/* ============================================================================
   5. CurrencyInput: TenderMate Rupiah input with architectural cap & dot format
   ============================================================================ */

export interface CurrencyInputProps {
  id: string;
  value: string;
  onChange: (rawDigits: string) => void;
  placeholder?: string;
  uncertain?: boolean;
}

export function CurrencyInput({
  id,
  value,
  onChange,
  placeholder = "0",
  uncertain = false,
}: CurrencyInputProps) {
  return (
    <div className="tm-currency-wrap" data-uncertain={uncertain ? "true" : "false"}>
      <span className="tm-currency-cap" aria-hidden="true">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        className="tm-currency-field-input tm-tabular"
        value={formatRupiahInput(value)}
        onChange={(e) => onChange(parseRupiahInput(e.target.value))}
        placeholder={placeholder}
      />
    </div>
  );
}
