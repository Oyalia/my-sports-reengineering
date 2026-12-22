import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#0b171e] p-8 text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
          <Compass className="w-7 h-7 text-[#ee2e24]" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#ee2e24]">404</p>
        <h1 className="text-2xl font-black text-white">Сторінку не знайдено</h1>
        <p className="text-sm text-white/60 leading-relaxed">
          Запитаний матч, команда або сторінка відсутні чи були переміщені.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#ee2e24] hover:bg-[#d42820] text-white text-sm font-bold transition-colors"
          >
            <Home className="w-4 h-4" /> Повернутися на головну
          </Link>
        </div>
      </div>
    </div>
  );
}
