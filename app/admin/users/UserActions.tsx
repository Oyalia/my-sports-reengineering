"use client";

import { updateUserRole, deleteUser } from "@/actions/admin";
import { toast } from "sonner";
import { UserRole } from "@prisma/client";
import { useState } from "react";

export function UserRoleSelect({ userId, currentRole }: { userId: string, currentRole: UserRole }) {
  const [role, setRole] = useState(currentRole);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as UserRole;
    setRole(newRole);
    const res = await updateUserRole(userId, newRole);
    if (res.success) {
      toast.success("Роль оновлено");
    } else {
      toast.error(res.error || "Помилка");
      setRole(currentRole);
    }
  };

  return (
    <select 
      value={role} 
      onChange={handleChange}
      className={`text-[10px] font-black uppercase px-2 py-1 rounded cursor-pointer border-none outline-none ${
        role === 'ADMIN' ? 'bg-red-500/20 text-red-500' : 
        role === 'CONTENT_MANAGER' ? 'bg-blue-500/20 text-blue-500' : 
        'bg-white/10 text-white/70'
      }`}
    >
      <option className="bg-slate-900 text-white" value="USER">USER</option>
      <option className="bg-slate-900 text-white" value="CONTENT_MANAGER">CONTENT_MANAGER</option>
      <option className="bg-slate-900 text-white" value="ADMIN">ADMIN</option>
    </select>
  );
}

export function DeleteUserButton({ userId }: { userId: string }) {
  const handleDelete = async () => {
    if (confirm("Ви впевнені, що хочете видалити цього користувача? Це незворотньо!")) {
      const res = await deleteUser(userId);
      if (res.success) {
        toast.success("Користувача видалено");
      } else {
        toast.error(res.error || "Помилка видалення");
      }
    }
  };

  return (
    <button onClick={handleDelete} className="text-xs font-bold text-red-500/50 hover:text-red-500 transition-colors ml-4 underline">
      Видалити
    </button>
  );
}
