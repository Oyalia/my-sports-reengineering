"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search, Loader2 } from "lucide-react";
import { useDebounce } from "@/lib/hooks";

interface SearchResult {
  id: string;
  type: "team" | "player";
  title: string;
  subtitle: string;
  image: string | null;
  href: string;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const fetchResults = useCallback(async (q: string) => {
    if (!q || q.length < 2) {
      setResults([]);
      return;
    }
    try {
      setIsLoading(true);
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults(debouncedQuery);
  }, [debouncedQuery, fetchResults]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery("");
    setResults([]);
    router.push(href);
  };

  const teams = results.filter((r) => r.type === "team");
  const players = results.filter((r) => r.type === "player");

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-white/50 bg-white/5 hover:bg-white/10 hover:text-white transition-colors rounded-md border border-white/10 w-full max-w-[240px]"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left hidden sm:inline">Пошук...</span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-white/20 bg-white/5 px-1.5 font-mono text-[10px] font-medium text-white/50 opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Пошук команд та гравців..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {isLoading ? (
              <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin mr-2" /> Шукаємо...
              </div>
            ) : query.length < 2 ? (
              "Введіть мінімум 2 символи"
            ) : (
              "Нічого не знайдено."
            )}
          </CommandEmpty>

          {!isLoading && teams.length > 0 && (
            <CommandGroup heading="Команди">
              {teams.map((team) => (
                <CommandItem
                  key={team.id}
                  value={`team-${team.id}`}
                  onSelect={() => handleSelect(team.href)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                    {team.image ? (
                      <img src={team.image} alt={team.title} className="h-4 w-4 object-contain" />
                    ) : (
                      <span className="text-[10px] font-bold text-muted-foreground">{team.title.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate">{team.title}</span>
                    <span className="text-[10px] text-muted-foreground uppercase">{team.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {!isLoading && players.length > 0 && (
            <CommandGroup heading="Гравці">
              {players.map((player) => (
                <CommandItem
                  key={player.id}
                  value={`player-${player.id}`}
                  onSelect={() => handleSelect(player.href)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                    {player.image ? (
                      <img src={player.image} alt={player.title} className="h-4 w-4 object-contain" />
                    ) : (
                      <span className="text-[10px] font-bold text-muted-foreground">{player.title.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate">{player.title}</span>
                    <span className="text-[10px] text-muted-foreground">{player.subtitle}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
