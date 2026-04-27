"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="p-2 text-white/40 hover:text-[#ee2e24] transition-colors rounded-lg hover:bg-red-500/10 group"
      title="Вихід"
    >
      <LogOut className="h-5 w-5" />
    </button>
  );
}
