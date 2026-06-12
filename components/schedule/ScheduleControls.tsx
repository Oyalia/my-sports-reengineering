"use client";

import { useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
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

const SPORT_FILTERS = [
  { id: "all",        label: "Всі види" },
  { id: "FOOTBALL",   label: "Футбол" },
  { id: "BASKETBALL", label: "Баскетбол" },
  { id: "TENNIS",     label: "Теніс" },
  { id: "HOCKEY",     label: "Хокей" },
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
  const sportParam  = searchParams.get("sport") ?? "all";

  const selectedDate = dateParam ? new Date(dateParam) : new Date();
  const quickDays    = [-1, 0, 1, 2].map(o => addDays(new Date(), o));
  const quickLabels  = ["Вчора", "Сьогодні", "Завтра", "+2 дні"];

  const navigate = useCallback((newDate: Date, status?: string, sport?: string) => {
    return getUrl(newDate, status, sport);
  }, [pathname, searchParams]);

  const getUrl = useCallback((newDate: Date, status?: string, sport?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", format(newDate, "yyyy-MM-dd"));
    
    if (status && status !== "all") params.set("status", status);
    else if (status === "all") params.delete("status");
    
    if (sport && sport !== "all") params.set("sport", sport);
    else if (sport === "all") params.delete("sport");
    
    return `${pathname}?${params.toString()}`;
  }, [pathname, searchParams]);

  return (
    <div className="sticky top-16 z-30 bg-[#001018] border-b border-white/[0.06]">
      {/* Date row */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04] overflow-x-auto scrollbar-none">
        <CalendarDays className="h-4 w-4 text-white/25 shrink-0" />
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
          onClick={() => router.push(getUrl(addDays(selectedDate, -1), statusParam, sportParam))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {quickDays.map((day, i) => (
          <Link key={i} href={getUrl(day, statusParam !== "all" ? statusParam : undefined, sportParam !== "all" ? sportParam : undefined)}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0",
              isSameDay(day, selectedDate)
                ? "bg-[#ee2e24] text-white shadow shadow-[#ee2e24]/30"
                : "text-white/45 hover:text-white hover:bg-white/5"
            )}>
            {quickLabels[i]}
          </Link>
        ))}
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-white/40 hover:text-white"
          onClick={() => router.push(getUrl(addDays(selectedDate, 1), statusParam, sportParam))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="ml-auto shrink-0">
          <DatePicker
            value={selectedDate}
            onChange={d => d && router.push(getUrl(d, statusParam, sportParam))}
            clearable={false}
            className="h-7 text-xs px-2 min-w-[140px]"
          />
        </div>
      </div>

      {/* Filters row (Sport + Status) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-2 overflow-x-auto scrollbar-none border-b border-white/[0.04]">
        <div className="flex items-center gap-1.5 shrink-0">
          {SPORT_FILTERS.map(f => (
            <Link key={f.id}
              href={getUrl(selectedDate, statusParam, f.id)}
              className={cn(
                "px-3 py-1 text-xs font-bold rounded-full border transition-all shrink-0",
                sportParam === f.id
                  ? "bg-[#3b82f6]/20 text-[#3b82f6] border-[#3b82f6]/30 shadow shadow-[#3b82f6]/10"
                  : "bg-transparent text-white/45 border-white/10 hover:text-white hover:border-white/30"
              )}>
              {f.label}
            </Link>
          ))}
        </div>

        <div className="hidden sm:block w-px h-5 bg-white/10 mx-2 shrink-0" />

        <div className="flex items-center gap-1.5 shrink-0">
          {STATUS_FILTERS.map(f => (
            <Link key={f.id}
              href={getUrl(selectedDate, f.id, sportParam)}
              className={cn(
                "px-3 py-1 text-xs font-bold rounded-full border transition-all shrink-0",
                statusParam === f.id
                  ? "bg-[#ee2e24] text-white border-[#ee2e24] shadow shadow-[#ee2e24]/20"
                  : "bg-transparent text-white/45 border-white/10 hover:text-white hover:border-white/30"
              )}>
              {f.id === "LIVE" ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {f.label}
                </span>
              ) : f.label}
            </Link>
          ))}
        </div>
        
        <div className="ml-auto text-xs text-white/25 hidden md:block capitalize shrink-0">
          {format(selectedDate, "d MMMM yyyy", { locale: uk })}
        </div>
      </div>
    </div>
  );
}
