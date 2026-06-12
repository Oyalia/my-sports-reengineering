"use client";

import { Star } from "lucide-react";
import { useState, useEffect } from "react";
import { isFavorite, toggleFavorite } from "@/components/catalog/CatalogSidebar";

export function SaveMatchButton({ match }: { match: any }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isFavorite(match.id, "match" as any));
    
    const handler = () => setSaved(isFavorite(match.id, "match" as any));
    window.addEventListener("favs-changed", handler);
    return () => window.removeEventListener("favs-changed", handler);
  }, [match.id]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const name = `${match.homeTeam.name} - ${match.awayTeam.name}`;
    toggleFavorite({ id: match.id, type: "match" as any, name });
  };

  return (
    <button onClick={handleToggle} className="p-2 -mr-2 text-white/20 hover:text-[#f59e0b] transition-colors z-10 relative">
      <Star className={`w-5 h-5 ${saved ? "fill-[#f59e0b] text-[#f59e0b]" : ""}`} />
    </button>
  );
}
