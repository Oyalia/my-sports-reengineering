"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { addDays, isSameDay, format } from "date-fns";
import { uk } from "date-fns/locale";

export function FilterBar() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const filters = [
    { id: "all",       label: "ВСІ"         },
    { id: "live",      label: "LIVE"        },
    { id: "odds",      label: "КОЕФІЦІЄНТИ" },
    { id: "finished",  label: "ЗАВЕРШЕНІ"   },
    { id: "scheduled", label: "ЗАПЛАНОВАНІ" },
  ];

  // Quick-select day chips: -1, today, +1, +2, +3
  const quickDays = [-1, 0, 1, 2, 3].map((offset) => addDays(new Date(), offset));

  const dayLabel = (d: Date, offset: number) => {
    if (offset === -1) return "Вчора";
    if (offset === 0)  return "Сьогодні";
    if (offset === 1)  return "Завтра";
    return format(d, "EEE d MMM", { locale: uk });
  };

  return (
    <div className="flex flex-col border-b border-border/50">
      {/* ── Status Filters ── */}
      <div className="flex items-center gap-1 px-3 py-2 flex-wrap gap-y-2">
        {filters.map((filter) => (
          <button
            key={filter.id}
            id={`filter-${filter.id}`}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              "px-3 py-1 text-xs font-bold rounded border transition-all duration-150 whitespace-nowrap",
              activeFilter === filter.id
                ? "bg-[#ee2e24] text-white border-[#ee2e24] shadow shadow-[#ee2e24]/30"
                : "bg-transparent text-foreground/70 border-border hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {filter.id === "live" ? (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {filter.label}
              </span>
            ) : (
              filter.label
            )}
          </button>
        ))}

        {/* ── Full DatePicker (right side) ── */}
        <div className="ml-auto flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-white/30 shrink-0" />
          <DatePicker
            id="matches-date-picker"
            value={selectedDate}
            onChange={(d) => d && setSelectedDate(d)}
            clearable={false}
            className="h-7 text-xs px-2 min-w-[140px]"
          />
        </div>
      </div>

      {/* ── Quick Day Chips ── */}
      <div className="flex items-center gap-1 px-3 pb-2 overflow-x-auto scrollbar-none">
        {/* Prev arrow */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 text-foreground/50 hover:text-foreground"
          onClick={() => setSelectedDate((d) => addDays(d, -1))}
          id="date-prev-btn"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {quickDays.map((day, i) => {
          const offset = i - 1;
          const isActive = isSameDay(day, selectedDate);
          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 capitalize",
                isActive
                  ? "bg-[#ee2e24] text-white shadow shadow-[#ee2e24]/30"
                  : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/10"
              )}
            >
              {dayLabel(day, offset)}
            </button>
          );
        })}

        {/* Next arrow */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 text-foreground/50 hover:text-foreground"
          onClick={() => setSelectedDate((d) => addDays(d, 1))}
          id="date-next-btn"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
