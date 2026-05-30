import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { LiveTicker } from "@/components/news/LiveTicker";
import { ScheduleControls } from "@/components/schedule/ScheduleControls";
import ScheduleFeed from "@/components/schedule/ScheduleFeed";
import { MatchesSidebar } from "@/components/schedule/MatchesSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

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
    <div className="flex flex-col min-h-screen bg-[#00131b]">
      <Header />
      <LiveTicker />

      <div className="flex flex-1 max-w-screen-2xl mx-auto w-full">
        {/* Left sidebar */}
        <Suspense fallback={null}>
          <MatchesSidebar activeSport={sport ?? "football"} />
        </Suspense>

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Client date/filter controls — updates URL → triggers server re-render */}
          <Suspense fallback={null}>
            <ScheduleControls />
          </Suspense>

          {/* Server Component: fetches from DB based on URL params */}
          <ScrollArea className="flex-1">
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
          </ScrollArea>
        </main>
      </div>
    </div>
  );
}
