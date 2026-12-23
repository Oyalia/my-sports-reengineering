"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { useDebounce } from "@/lib/hooks";
import { PlayerAvatar } from "@/components/catalog/PlayerAvatar";
import { SportImage } from "@/components/catalog/SportImage";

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
  const debouncedQuery = useDebounce(query, 150);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const q = debouncedQuery.trim();
    if (!q) {
      return () => controller.abort();
    }

    let cancelled = false;
    (async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { results?: SearchResult[] };
        if (!cancelled) {
          setResults(data.results || []);
        }
      } catch {
        // Ignore abort / transient search errors
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debouncedQuery]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery("");
    setResults([]);
    router.push(href);
  };

  const teams = results.filter((r) => r.type === "team");
  const players = results.filter((r) => r.type === "player");

  return (
    <div className="relative w-full max-w-[240px]" ref={wrapperRef}>
      <div className="relative flex items-center w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
        <input
          ref={inputRef}
          type="text"
          className="w-full h-9 pl-9 pr-10 text-sm text-white bg-white/5 border border-white/10 rounded-md focus:outline-none focus:ring-1 focus:ring-[#ee2e24] focus:bg-white/10 transition-colors placeholder:text-white/30"
          placeholder="Пошук..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.length > 0) setOpen(true);
          }}
        />
        {!query && (
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex h-5 items-center gap-1 rounded border border-white/20 bg-white/5 px-1.5 font-mono text-[10px] font-medium text-white/50 opacity-100 pointer-events-none">
            <span className="text-xs">⌘</span>K
          </kbd>
        )}
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 text-white/50 animate-spin" />
          </div>
        )}
      </div>

      {open && query.length > 0 && (
        <div className="absolute top-full mt-2 w-[300px] sm:w-[400px] -right-4 sm:right-0 bg-[#001e28] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-[100]">
          <div className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
            
            {isLoading && results.length === 0 && (
              <div className="p-4 text-center text-sm text-white/50 flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Шукаємо...
              </div>
            )}

            {!isLoading && query.length === 0 && (
              <div className="p-4 text-center text-sm text-white/50">
                Введіть літеру для пошуку...
              </div>
            )}

            {!isLoading && query.length >= 1 && results.length === 0 && (
              <div className="p-4 text-center text-sm text-white/50">
                Нічого не знайдено за запитом &ldquo;{query}&rdquo;
              </div>
            )}

            {teams.length > 0 && (
              <div className="mb-2">
                <h4 className="px-3 py-2 text-xs font-bold text-white/40 uppercase tracking-widest">Команди</h4>
                <div className="space-y-1">
                  {teams.map((team) => (
                    <button
                      key={team.id}
                      onClick={() => handleSelect(team.href)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left group"
                    >
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                        {team.image ? (
                          <SportImage src={team.image} alt={team.title} className="w-5 h-5 object-contain group-hover:scale-110 transition-transform" />
                        ) : (
                          <span className="text-xs font-bold text-white/50">{team.title.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-white/90 truncate">{team.title}</span>
                        <span className="text-[10px] text-white/40 uppercase tracking-wider">{team.subtitle}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {players.length > 0 && (
              <div>
                <h4 className="px-3 py-2 text-xs font-bold text-white/40 uppercase tracking-widest">Гравці</h4>
                <div className="space-y-1">
                  {players.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => handleSelect(player.href)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left group"
                    >
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0 overflow-hidden">
                        <PlayerAvatar
                          src={player.image}
                          alt={player.title}
                          seed={player.id}
                          className="w-full h-full object-cover"
                          iconClassName="w-4 h-4"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-white/90 truncate">{player.title}</span>
                        <span className="text-[10px] text-white/40">{player.subtitle}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
