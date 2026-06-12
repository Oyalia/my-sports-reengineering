import { getLeagues, getTeams } from "@/actions/catalog";
import { TierListsClient } from "@/components/tier-list/TierListsClient";

export const metadata = {
  title: "Тир-листи | Спортивний каталог",
};

export default async function TierListsPage() {
  const [leaguesResult, teamsResult] = await Promise.all([
    getLeagues(), // fetch all leagues
    getTeams({ pageSize: 40 }) // initial teams
  ]);

  const leagues = leaguesResult.success ? leaguesResult.data ?? [] : [];
  const initialTeams = teamsResult.success ? teamsResult.data ?? [] : [];

  return (
    <TierListsClient initialLeagues={leagues} initialTeams={initialTeams} />
  );
}
