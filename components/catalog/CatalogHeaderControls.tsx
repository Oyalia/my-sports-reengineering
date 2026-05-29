"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Search, Command, LogIn, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CatalogHeaderControls() {
  const { data: session, status } = useSession();
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf("MAC") >= 0);
  }, []);

  return (
    <div className="flex items-center gap-4">
      {/* Search Command Trigger (Apple Style) */}
      <button 
        className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/50 hover:text-white/80 transition-all duration-300 min-w-[240px]"
        onClick={() => { /* Here we'd open a dialog in a real implementation */ }}
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="text-sm">Швидкий пошук...</span>
        <div className="ml-auto flex items-center gap-1 opacity-70">
          <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] font-sans font-semibold flex items-center gap-0.5">
            {isMac ? <Command className="h-3 w-3" /> : "Ctrl"} K
          </kbd>
        </div>
      </button>

      {/* Mobile search icon */}
      <button className="md:hidden p-2 text-white/60 hover:text-white">
        <Search className="h-5 w-5" />
      </button>

      <div className="h-5 w-px bg-white/10 mx-1 hidden sm:block" />

      {/* Auth Controls */}
      {status === "loading" ? (
        <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
      ) : session ? (
        <Link href="/dashboard" className="no-underline">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer">
            <span className="text-sm font-semibold text-white/90 hidden sm:block">
              {session.user?.name?.split(" ")[0] || "Профіль"}
            </span>
            {session.user?.image ? (
              <img src={session.user.image} alt="" className="w-7 h-7 rounded-full border border-white/20" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#ee2e24] to-[#f59e0b] flex items-center justify-center text-xs font-bold text-white shadow-lg">
                {session.user?.name?.[0]?.toUpperCase() || session.user?.email?.[0]?.toUpperCase() || "U"}
              </div>
            )}
          </div>
        </Link>
      ) : (
        <Link href="/login" className="no-underline">
          <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 gap-2 h-9 rounded-full px-4">
            <LogIn className="h-4 w-4" />
            <span className="text-sm font-bold tracking-wide">ВХІД</span>
          </Button>
        </Link>
      )}
    </div>
  );
}
