import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { getMatchById } from "@/actions/catalog";
import { ChevronLeft, Trophy } from "lucide-react";
import { MatchDetailClient } from "./MatchDetailClient";
import { redirect, notFound } from "next/navigation";
import { Twemoji } from "@/components/ui/Twemoji";
import { getCountryEmoji } from "@/lib/countries";

import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

export const dynamic = 'force-dynamic';

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['match', id],
    queryFn: async () => {
      const res = await getMatchById(id);
      if (!res.success || !res.data) throw new Error("Match not found");
      return res.data;
    },
  });

  const state = dehydrate(queryClient);
  
  // Check if we found the match on the server
  const matchQuery = state.queries.find(q => q.queryKey[0] === 'match' && q.queryKey[1] === id);
  if (matchQuery?.state?.status === 'error' || !matchQuery?.state?.data) {
    return (
      <div className="min-h-screen bg-[#00131b] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <Trophy className="h-12 w-12 text-white/10" />
          <p className="text-white/40">Матч не знайдено</p>
          <Link href="/matches" className="text-[#ee2e24] text-sm hover:underline">← До розкладу</Link>
        </div>
      </div>
    );
  }

  const matchData = matchQuery.state.data as any;
  if (matchData.slug && id !== matchData.slug) {
    redirect(`/matches/${matchData.slug}`);
  }

  return (
    <HydrationBoundary state={state}>
      <div className="min-h-screen bg-[#00131b] flex flex-col">
        <Header />

        {/* Back */}
        <div className="max-w-3xl mx-auto w-full px-4 pt-4">
          <Link href="/matches" className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors no-underline mb-2">
            <ChevronLeft className="h-4 w-4" /> До розкладу
          </Link>
        </div>

        <div className="max-w-3xl mx-auto w-full">
          {/* Client Tabs Component */}
          <MatchDetailClient matchId={id} />
        </div>
      </div>
    </HydrationBoundary>
  );
}
