"use client";

import { updateNewsStatus } from "@/actions/admin";
import { toast } from "sonner";
import { useState } from "react";

export function NewsActionButtons({ newsId }: { newsId: string }) {
  const [loading, setLoading] = useState(false);

  const handleAction = async (status: "APPROVED" | "REJECTED") => {
    setLoading(true);
    const res = await updateNewsStatus(newsId, status);
    if (res.success) {
      toast.success(status === "APPROVED" ? "Схвалено!" : "Відхилено!");
    } else {
      toast.error(res.error || "Помилка");
    }
    setLoading(false);
  };

  return (
    <div className="flex gap-3 mt-4">
      <button 
        onClick={() => handleAction("APPROVED")}
        disabled={loading}
        className="px-4 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 disabled:opacity-50 rounded-lg font-bold text-sm transition-colors"
      >
        Схвалити
      </button>
      <button 
        onClick={() => handleAction("REJECTED")}
        disabled={loading}
        className="px-4 py-2 bg-red-500/20 text-red-500 hover:bg-red-500/30 disabled:opacity-50 rounded-lg font-bold text-sm transition-colors"
      >
        Відхилити
      </button>
    </div>
  );
}
