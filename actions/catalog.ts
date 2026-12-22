"use server";

import { unstable_cache } from "next/cache";
import {
  fetchLeagues,
  fetchLeagueByIdentifier,
  type GetLeaguesParams,
} from "@/lib/services/league.service";
import {
  fetchTeams,
  fetchTeamByIdentifier,
  type GetTeamsParams,
} from "@/lib/services/team.service";
import {
  fetchPlayers,
  fetchPlayerByIdentifier,
  type GetPlayersParams,
} from "@/lib/services/player.service";
import { fetchMatchByIdentifier } from "@/lib/services/match.service";

const cachedFetchLeagues = unstable_cache(
  async (sportType?: GetLeaguesParams["sportType"], isPinned?: boolean) =>
    fetchLeagues({ sportType, isPinned }),
  ["catalog-leagues-v2"],
  { revalidate: 300 }
);

const cachedFetchTeamById = unstable_cache(
  async (id: string) => fetchTeamByIdentifier(id),
  ["catalog-team-by-id-v2"],
  { revalidate: 300 }
);

const cachedFetchPlayerById = unstable_cache(
  async (id: string) => fetchPlayerByIdentifier(id),
  ["catalog-player-by-id-v2"],
  { revalidate: 300 }
);

const cachedFetchMatchById = unstable_cache(
  async (id: string) => fetchMatchByIdentifier(id),
  ["catalog-match-by-id-v2"],
  { revalidate: 60 }
);

export async function getLeagues(params?: GetLeaguesParams) {
  return cachedFetchLeagues(params?.sportType, params?.isPinned);
}

export async function getLeagueById(id: string) {
  return fetchLeagueByIdentifier(id);
}

export async function getTeams(params?: GetTeamsParams) {
  return fetchTeams(params);
}

export async function getTeamById(id: string) {
  return cachedFetchTeamById(id);
}

export async function getPlayers(params?: GetPlayersParams) {
  return fetchPlayers(params);
}

export async function getPlayerById(id: string) {
  return cachedFetchPlayerById(id);
}

export async function getMatchById(id: string) {
  return cachedFetchMatchById(id);
}
