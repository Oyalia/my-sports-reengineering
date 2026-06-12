"use client";

import { Trash2 } from "lucide-react";
import { deleteFantasyTeam } from "@/actions/fantasy";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";

export function DeleteTeamButton({ teamId }: { teamId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Ви впевнені, що хочете видалити цю команду?")) return;
    
    setIsDeleting(true);
    const res = await deleteFantasyTeam(teamId);
    
    if (res.success) {
      toast.success("Команду видалено");
      router.refresh();
    } else {
      toast.error(res.error || "Помилка видалення");
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 text-white/30 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors disabled:opacity-50"
      title="Видалити команду"
    >
      <Trash2 className="w-5 h-5" />
    </button>
  );
}
