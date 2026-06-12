"use client";

import { deleteNews } from "@/actions/admin";
import { toast } from "sonner";
import { useState } from "react";

export function NewsDeleteButton({ newsId }: { newsId: string }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Ви впевнені, що хочете видалити цю новину?")) return;
    
    setLoading(true);
    const res = await deleteNews(newsId);
    if (res.success) {
      toast.success("Новину видалено!");
    } else {
      toast.error(res.error || "Помилка");
    }
    setLoading(false);
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={loading}
      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 disabled:opacity-50 font-bold text-xs rounded transition-colors"
    >
      Видалити
    </button>
  );
}
