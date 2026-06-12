import { getTeamById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import { TierListBoard } from "@/components/tier-list/TierListBoard";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TeamTierListPage({ params }: Props) {
  const { id } = await params;
  const result = await getTeamById(id);
  
  if (!result.success || !result.data) notFound();

  const team = result.data;
  const players = team.players ?? [];

  const initialItems = players.map((p) => ({
    id: p.id,
    name: p.name,
    image: p.image,
    seed: p.slug || p.id,
  }));

  return (
    <div className="space-y-6">
      <Link href="/tier-lists" className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline">
        <ChevronLeft className="h-4 w-4" />
        Всі тир-листи
      </Link>
      <TierListBoard 
        initialItems={initialItems} 
        title={`Тир-лист гравців: ${team.name}`} 
      />
    </div>
  );
}
