"use client";

import { useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { addDays, isSameDay, format } from "date-fns";
import { uk } from "date-fns/locale";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { id: "all",       label: "ВСІ"          },
  { id: "LIVE",      label: "LIVE"         },
  { id: "FINISHED",  label: "ЗАВЕРШЕНІ"    },
  { id: "SCHEDULED", label: "ЗАПЛАНОВАНІ"  },
];

/**
 * CLIENT COMPONENT — manages date/filter state via URL search params.
 * Changes trigger a server re-render of ScheduleFeed (RSC).
 */
export function ScheduleControls() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const dateParam   = searchParams.get("date");
  const statusParam = searchParams.get("status") ?? "all";

  const selectedDate = dateParam ? new Date(dateParam) : new Date();
  const quickDays    = [-1, 0, 1, 2].map(o => addDays(new Date(), o));
  const quickLabels  = ["Вчора", "Сьогодні", "Завтра", "+2 дні"];

  const navigate = useCallback((newDate: Date, status?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", format(newDate, "yyyy-MM-dd"));
    if (status && status !== "all") params.set("status", status);
    else params.delete("status");
    router.push(`${pathname}?${params.toString()}`);
  }, [router, pathname, searchParams]);

  return (
    <div className="sticky top-16 z-30 bg-[#001018] border-b border-white/[0.06]">
      {/* Date row */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04] overflow-x-auto scrollbar-none">
        <CalendarDays className="h-4 w-4 text-white/25 shrink-0" />
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
          onClick={() => navigate(addDays(selectedDate, -1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {quickDays.map((day, i) => (
          <button key={i} onClick={() => navigate(day, statusParam !== "all" ? statusParam : undefined)}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0",
              isSameDay(day, selectedDate)
                ? "bg-[#ee2e24] text-white shadow shadow-[#ee2e24]/30"
                : "text-white/45 hover:text-white hover:bg-white/5"
            )}>
            {quickLabels[i]}
          </button>
        ))}
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
          onClick={() => navigate(addDays(selectedDate, 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="ml-auto shrink-0">
          <DatePicker
            value={selectedDate}
            onChange={d => d && navigate(d, statusParam !== "all" ? statusParam : undefined)}
            clearable={false}
            className="h-7 text-xs px-2 min-w-[140px]"
          />
        </div>
      </div>

      {/* Status filter row */}
      <div className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto scrollbar-none">
        {STATUS_FILTERS.map(f => (
          <button key={f.id}
            onClick={() => navigate(selectedDate, f.id !== "all" ? f.id : undefined)}
            className={cn(
              "px-3 py-1 text-xs font-bold rounded-full border transition-all shrink-0",
              statusParam === f.id || (f.id === "all" && statusParam === "all")
                ? "bg-[#ee2e24] text-white border-[#ee2e24] shadow shadow-[#ee2e24]/20"
                : "bg-transparent text-white/45 border-white/10 hover:text-white hover:border-white/30"
            )}>
            {f.id === "LIVE" ? (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {f.label}
              </span>
            ) : f.label}
          </button>
        ))}
        <div className="ml-auto text-xs text-white/25 hidden sm:block capitalize shrink-0">
          {format(selectedDate, "d MMMM yyyy", { locale: uk })}
        </div>
      </div>
    </div>
  );
}
