export interface MatchDetailPlayer {
  id: string;
  slug: string | null;
  name: string;
  position: string;
  shirtNumber: number | null;
  image: string | null;
}

export interface MatchDetailTeam {
  id: string;
  slug: string | null;
  name: string;
  shortName: string | null;
  logo: string | null;
  players: MatchDetailPlayer[];
}

export interface MatchDetailEvent {
  id: string;
  matchId: string;
  type: string;
  minute: number | null;
  addedTime?: number | null;
  team: string | null;
  playerId?: string | null;
  playerName: string | null;
  player2Id?: string | null;
  player2Name: string | null;
  detail?: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
}

export interface MatchStandingRow {
  id: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalDifference: number;
  points: number;
  form: string | null;
  team: {
    name: string;
    shortName: string | null;
  };
}

export interface MatchH2HRow {
  id: string;
  slug: string | null;
  startTime: Date | string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { name: string };
  awayTeam: { name: string };
  league: { name: string };
}

export interface MatchDetailData {
  id: string;
  slug: string | null;
  status: string;
  sportType: string;
  homeScore: number | null;
  awayScore: number | null;
  minute: number | null;
  round: string | null;
  venue: string | null;
  referee: string | null;
  attendance: number | null;
  startTime: Date | string;
  homeTeam: MatchDetailTeam;
  awayTeam: MatchDetailTeam;
  league: {
    id: string;
    name: string;
    country: string;
    countryCode: string | null;
  };
  season: { id: string; name: string } | null;
  events: MatchDetailEvent[];
  result: {
    extendedStats: unknown;
  } | null;
  h2h: MatchH2HRow[];
  standings: MatchStandingRow[];
}
