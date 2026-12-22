export default function GlobalLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-white/15 border-t-[#ee2e24] animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-white/40">
          Завантаження MySports...
        </p>
      </div>
    </div>
  );
}
