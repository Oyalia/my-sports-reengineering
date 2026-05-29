"use client";

import * as React from "react";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// ─── Types ────────────────────────────────────────────────────────

export interface DatePickerProps {
  /** Currently selected date */
  value?: Date;
  /** Called when the user picks a date */
  onChange?: (date: Date | undefined) => void;
  /** Placeholder text shown when no date is selected */
  placeholder?: string;
  /** Disable dates before this date */
  minDate?: Date;
  /** Disable dates after this date */
  maxDate?: Date;
  /** Additional class on the trigger button */
  className?: string;
  /** Disable the entire picker */
  disabled?: boolean;
  /** Show a clear button when a date is selected */
  clearable?: boolean;
  /** Unique id for testing / accessibility */
  id?: string;
}

// ─── DatePicker ───────────────────────────────────────────────────

export function DatePicker({
  value,
  onChange,
  placeholder = "Оберіть дату",
  minDate,
  maxDate,
  className,
  disabled = false,
  clearable = true,
  id,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (date: Date | undefined) => {
    onChange?.(date);
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(undefined);
  };

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          className={cn(
            "group justify-start gap-2 font-normal",
            "border-white/10 bg-white/5 text-white/70",
            "hover:bg-white/10 hover:text-white hover:border-white/20",
            "focus:ring-2 focus:ring-[#ee2e24]/50 focus:border-[#ee2e24]/50",
            "transition-all duration-200",
            !value && "text-white/30",
            className
          )}
        >
          <CalendarIcon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              value ? "text-[#ee2e24]" : "text-white/30 group-hover:text-white/60"
            )}
          />

          <span className="flex-1 text-left text-sm truncate">
            {value
              ? format(value, "d MMMM yyyy", { locale: uk })
              : placeholder}
          </span>

          {clearable && value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Очистити дату"
              onClick={handleClear}
              onKeyDown={(e) => e.key === "Enter" && handleClear(e as any)}
              className={cn(
                "ml-auto rounded-full p-0.5 shrink-0",
                "text-white/30 hover:text-white hover:bg-white/10 transition-colors"
              )}
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={value}
          onSelect={handleSelect}
          defaultMonth={value}
          disabled={(date) => {
            if (minDate && date < minDate) return true;
            if (maxDate && date > maxDate) return true;
            return false;
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

// ─── DateRangePicker ─────────────────────────────────────────────

export interface DateRange {
  from: Date | undefined;
  to?: Date | undefined;
}

export interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  clearable?: boolean;
  id?: string;
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Оберіть період",
  className,
  disabled = false,
  clearable = true,
  id,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (range: DateRange | undefined) => {
    onChange?.(range);
    // Close only when both dates are selected
    if (range?.from && range?.to) setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(undefined);
  };

  const label = React.useMemo(() => {
    if (!value?.from) return null;
    const from = format(value.from, "d MMM yyyy", { locale: uk });
    if (!value.to) return from;
    const to = format(value.to, "d MMM yyyy", { locale: uk });
    return `${from} — ${to}`;
  }, [value]);

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          className={cn(
            "group justify-start gap-2 font-normal",
            "border-white/10 bg-white/5 text-white/70",
            "hover:bg-white/10 hover:text-white hover:border-white/20",
            "focus:ring-2 focus:ring-[#ee2e24]/50 focus:border-[#ee2e24]/50",
            "transition-all duration-200",
            !label && "text-white/30",
            className
          )}
        >
          <CalendarIcon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              label ? "text-[#ee2e24]" : "text-white/30 group-hover:text-white/60"
            )}
          />

          <span className="flex-1 text-left text-sm truncate">
            {label ?? placeholder}
          </span>

          {clearable && label && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Очистити діапазон"
              onClick={handleClear}
              onKeyDown={(e) => e.key === "Enter" && handleClear(e as any)}
              className="ml-auto rounded-full p-0.5 shrink-0 text-white/30 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          selected={value as any}
          onSelect={handleSelect as any}
          defaultMonth={value?.from}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  );
}
