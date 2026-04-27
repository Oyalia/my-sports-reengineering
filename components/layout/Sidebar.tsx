"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { pinnedLeagues } from "@/lib/mock-data";
import { Pin, ChevronRight, Globe } from "lucide-react";
import { useLang } from "@/components/language-provider";

// Country list with translation keys
const countryList = [
  { flag: "🇬🇧", key: "country.england"     },
  { flag: "🇪🇸", key: "country.spain"       },
  { flag: "🇩🇪", key: "country.germany"     },
  { flag: "🇮🇹", key: "country.italy"       },
  { flag: "🇫🇷", key: "country.france"      },
  { flag: "🇵🇹", key: "country.portugal"    },
  { flag: "🇳🇱", key: "country.netherlands" },
  { flag: "🇺🇦", key: "country.ukraine"     },
  { flag: "🇧🇪", key: "country.belgium"     },
  { flag: "🇹🇷", key: "country.turkey"      },
  { flag: "🇺🇸", key: "country.usa"         },
  { flag: "🌍", key: "country.world"         },
];

// League name translation keys
const leagueNameKey: Record<string, string> = {
  epl: "league.epl",
  laliga: "league.laliga",
  seriea: "cat.all", // no dedicated key, fallback
  bundesliga: "league.bundesliga",
  upl: "league.upl",
  ukraineFirst: "league.upl",
  ukraineSecond: "league.upl",
  ligue1: "league.ligue1",
  euro: "league.ucl",
  ucl: "league.ucl",
  uel: "league.ucl",
  uecl: "league.ucl",
  unl: "league.ucl",
};

export function Sidebar() {
  const [activeLeague, setActiveLeague] = useState<string | null>(null);
  const { t } = useLang();

  return (
    <aside className="fs-sidebar hidden lg:flex flex-col w-[185px] shrink-0 border-r border-border/50">
      <ScrollArea className="flex-1">
        <div className="py-2">

          {/* Pinned Leagues */}
          <div className="px-3 py-2">
            <div className="flex items-center gap-2 mb-2">
              <Pin className="h-3.5 w-3.5 text-[#ee2e24]" />
              <span className="text-[11px] font-bold tracking-wider text-foreground/60 uppercase">
                {t("sidebar.pinned")}
              </span>
            </div>
            <div className="space-y-0.5">
              {pinnedLeagues.map((league) => {
                // Translate league name if possible, otherwise use raw name
                const nameKey = leagueNameKey[league.id];
                const displayName = nameKey ? t(nameKey) : league.name;

                return (
                  <button
                    key={league.id}
                    id={`sidebar-league-${league.id}`}
                    onClick={() => setActiveLeague(league.id)}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-[13px] transition-colors",
                      activeLeague === league.id
                        ? "bg-[#ee2e24]/10 text-[#ee2e24]"
                        : "text-foreground/80 hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="text-base leading-none shrink-0">{league.flag}</span>
                    <span className="truncate font-medium">{displayName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border/50 my-2 mx-3" />

          {/* Countries */}
          <div className="px-3 py-2">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-3.5 w-3.5 text-foreground/50" />
              <span className="text-[11px] font-bold tracking-wider text-foreground/60 uppercase">
                {t("sidebar.countries")}
              </span>
            </div>
            <div className="space-y-0.5">
              {countryList.map((country) => (
                <button
                  key={country.key}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-[13px] transition-colors text-foreground/80 hover:bg-muted hover:text-foreground group"
                >
                  <span className="text-base leading-none shrink-0">{country.flag}</span>
                  <span className="truncate font-medium flex-1">{t(country.key)}</span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

        </div>
      </ScrollArea>
    </aside>
  );
}
