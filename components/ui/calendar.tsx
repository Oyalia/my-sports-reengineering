"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { uk } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={uk}
      showOutsideDays={showOutsideDays}
      className={cn("p-4 select-none", className)}
      classNames={{
        // v10 API uses these class name keys
        root: "",
        months: "flex flex-col sm:flex-row gap-4",
        month: "flex flex-col gap-3",
        month_caption: "flex items-center justify-between px-1 pb-2",
        caption_label: "text-sm font-bold text-white capitalize tracking-wide",
        nav: "flex items-center gap-1",
        button_previous: cn(
          "h-7 w-7 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center",
          "text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer absolute left-1"
        ),
        button_next: cn(
          "h-7 w-7 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center",
          "text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer absolute right-1"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex mb-1",
        weekday:
          "text-white/30 rounded-md w-9 font-semibold text-[11px] text-center uppercase",
        week: "flex w-full mt-1",
        day: cn(
          "relative h-9 w-9 text-center text-sm p-0 focus-within:relative focus-within:z-20"
        ),
        day_button: cn(
          "h-9 w-9 rounded-lg font-medium text-sm text-white/70",
          "hover:bg-white/10 hover:text-white transition-colors cursor-pointer",
          "focus:outline-none focus:ring-2 focus:ring-[#ee2e24]/50"
        ),
        selected:
          "bg-[#ee2e24] text-white font-bold rounded-lg",
        today: "border border-[#ee2e24]/60 text-white font-semibold rounded-lg",
        outside: "text-white/20",
        disabled: "text-white/20 cursor-not-allowed",
        range_middle:
          "bg-[#ee2e24]/20 text-white rounded-none",
        range_start: "rounded-l-lg",
        range_end: "rounded-r-lg",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}
