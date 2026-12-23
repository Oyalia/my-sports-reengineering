"use client";

import { useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import {
  toggleFavorite,
  isFavorite,
  subscribeFavorites,
  type FavoriteItem,
} from "@/components/catalog/CatalogSidebar";

interface FavoriteButtonProps {
  item: FavoriteItem;
  className?: string;
}

export function FavoriteButton({ item, className = "" }: FavoriteButtonProps) {
  const active = useSyncExternalStore(
    subscribeFavorites,
    () => isFavorite(item.id, item.type),
    () => false
  );
  const [pulse, setPulse] = useState(false);

  const handle = () => {
    const added = toggleFavorite(item);
    if (added) {
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      title={active ? "Видалити з обраного" : "Додати до обраного"}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all duration-200 text-sm font-medium ${
        active
          ? "bg-[#f59e0b]/15 border-[#f59e0b]/40 text-[#f59e0b]"
          : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10 hover:border-white/20 hover:text-white"
      } ${pulse ? "scale-110" : "scale-100"} ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-all ${active ? "fill-[#f59e0b]" : "fill-transparent"}`}
      />
      <span className="hidden sm:inline">{active ? "В обраному" : "Обране"}</span>
    </button>
  );
}
