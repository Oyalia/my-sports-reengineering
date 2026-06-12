import { Lock, Crown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PaywallProps {
  title: string;
  description: string;
  className?: string;
}

export function Paywall({ title, description, className }: PaywallProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-3xl border border-white/10 p-8 text-center flex flex-col items-center justify-center min-h-[400px] glass-card", className)}>
      {/* Background blurs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      
      <div className="relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
          <Lock className="w-8 h-8 text-amber-400" />
        </div>
        
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-black uppercase tracking-widest mb-4">
          <Crown className="w-3 h-3" /> Premium Feature
        </div>

        <h3 className="text-2xl font-black text-white uppercase tracking-wide mb-3">
          {title}
        </h3>
        
        <p className="text-white/50 text-sm max-w-md mx-auto mb-8 font-medium leading-relaxed">
          {description}
        </p>

        <Link 
          href="/pricing"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-black text-black bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:scale-105 transition-transform uppercase tracking-wider shadow-[0_10px_30px_rgba(245,158,11,0.2)]"
        >
          Отримати доступ <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      
      {/* Fake background content representing blocked content */}
      <div className="absolute inset-0 z-0 opacity-[0.03] flex items-center justify-center pointer-events-none select-none overflow-hidden">
        <div className="w-[800px] h-[400px] border border-white rounded-lg flex flex-col p-4 gap-4">
          <div className="h-8 w-1/3 bg-white rounded" />
          <div className="flex-1 flex gap-4">
            <div className="w-1/4 bg-white rounded-lg" />
            <div className="flex-1 bg-white rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
