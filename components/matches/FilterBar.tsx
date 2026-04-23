"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/language-provider";

// Day names per language
const dayNames: Record<string, string[]> = {
  uk: ["НД", "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"],
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  pl: ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"],
};

export function FilterBar() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [dateOffset, setDateOffset] = useState(0);
  const { t, lang } = useLang();

  const filters = [
    { id: "all",       key: "filter.all"       },
    { id: "live",      key: "filter.live"      },
    { id: "odds",      key: "filter.odds"      },
    { id: "finished",  key: "filter.finished"  },
    { id: "scheduled", key: "filter.scheduled" },
  ];

  function getDateLabel(offset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const day   = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const days  = dayNames[lang] ?? dayNames["uk"];
    return `${day}/${month} ${days[date.getDay()]}`;
  }

  return (
    <div className="fs-filter-bar flex items-center gap-0 px-3 py-2 border-b border-border/50 flex-wrap gap-y-2">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1 flex-1 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.id}
            id={`filter-${filter.id}`}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              "px-3 py-1 text-xs font-bold rounded border transition-colors whitespace-nowrap",
              activeFilter === filter.id
                ? "bg-[#ee2e24] text-white border-[#ee2e24]"
                : "bg-transparent text-foreground/70 border-border hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {filter.id === "live" ? (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {t(filter.key)}
              </span>
            ) : (
              t(filter.key)
            )}
          </button>
        ))}
      </div>

      {/* Date Picker */}
      <div className="flex items-center gap-1 ml-auto">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-foreground/60 hover:text-foreground"
          onClick={() => setDateOffset((d) => d - 1)}
          id="date-prev-btn"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-border/50 bg-muted/50 text-xs font-medium cursor-pointer hover:bg-muted transition-colors">
          <Calendar className="h-3.5 w-3.5 text-foreground/50" />
          <span>{getDateLabel(dateOffset)}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-foreground/60 hover:text-foreground"
          onClick={() => setDateOffset((d) => d + 1)}
          id="date-next-btn"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
