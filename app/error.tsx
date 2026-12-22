"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[GlobalError]", error);
    }
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#0b171e] p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#ee2e24]/15 border border-[#ee2e24]/30 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-[#ee2e24]" />
        </div>
        <h2 className="text-2xl font-black text-white">Щось пішло не так</h2>
        <p className="text-sm text-white/60 leading-relaxed">
          Виникла непередбачена помилка під час завантаження сторінки. Спробуйте оновити розділ або
          повернутися на головну.
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-white/30">Код помилки: {error.digest}</p>
        )}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ee2e24] hover:bg-[#d42820] text-white text-sm font-bold transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Спробувати ще
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-bold transition-colors"
          >
            <Home className="w-4 h-4" /> На головну
          </Link>
        </div>
      </div>
    </div>
  );
}
