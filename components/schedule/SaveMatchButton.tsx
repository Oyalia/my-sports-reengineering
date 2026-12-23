"use client";

import { Star } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  isFavorite,
  subscribeFavorites,
  toggleFavorite,
} from "@/components/catalog/CatalogSidebar";

interface SaveMatchButtonProps {
  match: {
    id: string;
    homeTeam: { name: string };
    awayTeam: { name: string };
  };
}

export function SaveMatchButton({ match }: SaveMatchButtonProps) {
  const saved = useSyncExternalStore(
    subscribeFavorites,
    () => isFavorite(match.id, "match"),
    () => false
  );

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const name = `${match.homeTeam.name} - ${match.awayTeam.name}`;
    toggleFavorite({ id: match.id, type: "match", name });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={saved ? "Видалити матч з обраного" : "Додати матч до обраного"}
      className="p-2 -mr-2 text-white/20 hover:text-[#f59e0b] transition-colors z-10 relative"
    >
      <Star className={`w-5 h-5 ${saved ? "fill-[#f59e0b] text-[#f59e0b]" : ""}`} />
    </button>
  );
}
