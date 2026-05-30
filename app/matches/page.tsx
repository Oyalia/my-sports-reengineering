import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { ScheduleControls } from "@/components/schedule/ScheduleControls";
import ScheduleFeed from "@/components/schedule/ScheduleFeed";
import { CatalogSidebar } from "@/components/catalog/CatalogSidebar";
import { Loader2 } from "lucide-react";
import "@/app/catalog/catalog.css";

export const metadata = {
  title: "Live матчі та розклад — MySports UA",
  description: "Розклад матчів за датою, live результати та завершені поєдинки",
};

interface PageProps {
  searchParams: Promise<{ date?: string; status?: string; sport?: string; league?: string }>;
}

/**
 * SERVER COMPONENT page.
 * - ScheduleControls (Client): manages URL params (date/status/sport)
 * - ScheduleFeed (Server): fetches Prisma data on every navigation
 * - MatchesSidebar (Client): sport/league filter sidebar
 */
export default async function MatchesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { date, status, sport, league } = params;

  return (
    <div className="catalog-bg min-h-screen relative overflow-hidden">
      <Header />

      {/* Left decorative stripes */}
      <div className="absolute left-0 top-0 bottom-0 w-[calc(50%-700px)] border-r border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      {/* Right decorative stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-[calc(50%-700px)] border-l border-white/5 bg-[image:repeating-linear-gradient(315deg,_var(--pattern-fg)_0,_var(--pattern-fg)_1px,_transparent_0,_transparent_50%)] bg-[size:10px_10px] bg-fixed [--pattern-fg:rgba(255,255,255,0.05)] max-[1440px]:hidden z-0 pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex gap-0 relative z-10">
        {/* Left sidebar */}
        <CatalogSidebar />

        <main className="flex-1 min-w-0 py-8 lg:pl-8">
          {/* Client date/filter controls — updates URL → triggers server re-render */}
          <Suspense fallback={null}>
            <ScheduleControls />
          </Suspense>

          {/* Server Component: fetches from DB based on URL params */}
          <div className="flex-1 overflow-y-auto">
            <Suspense
              key={`${date}-${status}-${sport}-${league}`}
              fallback={
                <div className="flex items-center justify-center py-20 gap-3 text-white/30">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm">Завантаження розкладу…</span>
                </div>
              }
            >
              <ScheduleFeed date={date} status={status === "all" ? undefined : status} sport={sport} league={league} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
