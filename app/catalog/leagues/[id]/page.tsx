import { getLeagueById } from "@/actions/catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, MapPin, Users, Calendar, Trophy, ChevronRight, PlayCircle } from "lucide-react";
import { SportImage } from "@/components/catalog/SportImage";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getLeagueById(id);
  if (!result.success || !result.data) return { title: "Ліга не знайдена" };
  return { title: `${result.data.name} — Ліга` };
}

export default async function LeagueDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const search = await searchParams;
  const seasonParam = search.season as string | undefined;
  const tab = (search.tab as string) || "standings";
  const subtab = (search.subtab as string) || "overall";

  const result = await getLeagueById(id);
  if (!result.success || !result.data) notFound();

  const league = result.data;
  const seasons = league.seasons?.sort((a, b) => b.name.localeCompare(a.name)) ?? [];
  const currentSeason = seasonParam 
    ? seasons.find(s => s.name === seasonParam) 
    : (seasons.find(s => s.isCurrent) || seasons[0]);
    
  if (!currentSeason) notFound();

  const standings = currentSeason.standings ?? [];
  const matches = currentSeason.matches ?? [];
  
  const finishedMatches = matches.filter(m => m.status === 'FINISHED');
  const scheduledMatches = matches.filter(m => m.status !== 'FINISHED');

  // Compute Home / Away standings from matches
  const homeStandings = standings.map(st => {
    const s = { ...st, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
    matches.filter(m => m.homeTeamId === st.teamId && m.status === 'FINISHED').forEach(m => {
      const h = m.homeScore || 0;
      const a = m.awayScore || 0;
      s.played++;
      s.goalsFor += h;
      s.goalsAgainst += a;
      if (h > a) { s.won++; s.points += 3; }
      else if (h === a) { s.drawn++; s.points += 1; }
      else { s.lost++; }
    });
    return s;
  }).sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));

  const awayStandings = standings.map(st => {
    const s = { ...st, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
    matches.filter(m => m.awayTeamId === st.teamId && m.status === 'FINISHED').forEach(m => {
      const a = m.awayScore || 0;
      const h = m.homeScore || 0;
      s.played++;
      s.goalsFor += a;
      s.goalsAgainst += h;
      if (a > h) { s.won++; s.points += 3; }
      else if (a === h) { s.drawn++; s.points += 1; }
      else { s.lost++; }
    });
    return s;
  }).sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst));

  const displayedStandings = subtab === "home" ? homeStandings : subtab === "away" ? awayStandings : standings;

  const TABS = [
    { id: "overview", label: "Огляд" },
    { id: "results", label: "Результати" },
    { id: "fixtures", label: "Матчі" },
    { id: "standings", label: "Турнірна таблиця" },
    { id: "archive", label: "Архів" }
  ];

  const SUBTABS = [
    { id: "overall", label: "Загалом" },
    { id: "home", label: "Вдома" },
    { id: "away", label: "На виїзді" }
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link href="/catalog/leagues" className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white transition-colors no-underline">
        <ChevronLeft className="h-4 w-4" />
        Усі ліги
      </Link>

      {/* Header */}
      <div className="glass-card-accent p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 relative overflow-hidden">
        <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl flex-shrink-0 z-10">
          <SportImage src={league.logo} alt={league.name} fallback="🏆" className="w-14 h-14 object-contain" />
        </div>
        <div className="flex-1 z-10">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            {league.name}
          </h1>
          <div className="flex flex-wrap gap-3 mt-4 text-sm font-medium text-white/60">
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#ee2e24]" /> {league.country}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-[#ee2e24]" /> {league.teams?.length ?? 0} команд</span>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 text-white">Сезон {currentSeason.name}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto scrollbar-hide border-b border-white/10">
        {TABS.map(t => (
          <Link
            key={t.id}
            href={`/catalog/leagues/${league.id}?tab=${t.id}${seasonParam ? '&season='+seasonParam : ''}`}
            className={`px-5 py-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors border-b-2 ${tab === t.id ? 'text-[#ee2e24] border-[#ee2e24]' : 'text-white/40 border-transparent hover:text-white'}`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          
          {/* OVERVIEW TAB */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="glass-card p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Trophy className="h-5 w-5 text-[#ee2e24]" /> Лідери сезону</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {standings.slice(0, 3).map((st, i) => (
                    <div key={st.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4">
                      <div className="w-12 h-12 flex-shrink-0 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center">
                        <SportImage src={st.team.logo} alt={st.team.name} fallback={st.team.name.substring(0, 2)} className="w-8 h-8 object-contain" />
                      </div>
                      <div>
                        <div className="text-xs text-white/40 font-bold">#{i+1} Місце</div>
                        <div className="text-white font-bold truncate">{st.team.name}</div>
                        <div className="text-[#ee2e24] font-black text-lg">{st.points} Очок</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-[#ee2e24]" /> Останні результати</h3>
                <div className="space-y-2">
                  {finishedMatches.slice(0, 5).map(m => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex-1 flex justify-end items-center gap-3">
                        <span className="text-white font-medium text-sm text-right">{m.homeTeam.name}</span>
                        <SportImage src={m.homeTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="H" />
                      </div>
                      <div className="px-4 py-1 mx-4 rounded bg-[#ee2e24]/10 text-[#ee2e24] font-black text-lg min-w-[70px] text-center border border-[#ee2e24]/20">
                        {m.homeScore || 0} - {m.awayScore || 0}
                      </div>
                      <div className="flex-1 flex justify-start items-center gap-3">
                        <SportImage src={m.awayTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="A" />
                        <span className="text-white font-medium text-sm">{m.awayTeam.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <Link href={`/catalog/leagues/${league.id}?tab=results${seasonParam ? '&season='+seasonParam : ''}`} className="mt-4 block text-center text-sm font-medium text-[#ee2e24] hover:text-[#ff4444] transition-colors">
                  Дивитись усі результати
                </Link>
              </div>
            </div>
          )}

          {/* RESULTS TAB */}
          {tab === "results" && (
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                <h3 className="text-white font-bold">Останні результати</h3>
              </div>
              <div className="p-4 space-y-2">
                {finishedMatches.length === 0 && <div className="text-white/40 text-center py-8">Немає зіграних матчів</div>}
                {finishedMatches.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-transparent hover:border-white/10 transition-colors">
                    <div className="text-white/30 text-xs w-24">
                      {m.startTime.toLocaleDateString('uk-UA')}
                    </div>
                    <div className="flex-1 flex justify-end items-center gap-3">
                      <span className={`text-sm ${(m.homeScore || 0) > (m.awayScore || 0) ? 'text-white font-bold' : 'text-white/70'}`}>{m.homeTeam.name}</span>
                      <SportImage src={m.homeTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="H" />
                    </div>
                    <div className="px-4 py-1 mx-4 rounded bg-[#ee2e24]/10 text-[#ee2e24] font-black text-lg min-w-[70px] text-center border border-[#ee2e24]/20">
                      {m.homeScore || 0} - {m.awayScore || 0}
                    </div>
                    <div className="flex-1 flex justify-start items-center gap-3">
                      <SportImage src={m.awayTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="A" />
                      <span className={`text-sm ${(m.awayScore || 0) > (m.homeScore || 0) ? 'text-white font-bold' : 'text-white/70'}`}>{m.awayTeam.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FIXTURES TAB */}
          {tab === "fixtures" && (
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                <h3 className="text-white font-bold">Розклад матчів</h3>
              </div>
              <div className="p-4 space-y-2">
                {scheduledMatches.length === 0 && <div className="text-white/40 text-center py-8">Немає запланованих матчів</div>}
                {scheduledMatches.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-transparent hover:border-white/10 transition-colors">
                    <div className="text-white/30 text-xs w-24">
                      {m.startTime.toLocaleDateString('uk-UA')}
                    </div>
                    <div className="flex-1 flex justify-end items-center gap-3">
                      <span className="text-white text-sm">{m.homeTeam.name}</span>
                      <SportImage src={m.homeTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="H" />
                    </div>
                    <div className="px-4 py-1 mx-4 rounded bg-white/5 text-white/50 font-bold text-sm min-w-[70px] text-center">
                      vs
                    </div>
                    <div className="flex-1 flex justify-start items-center gap-3">
                      <SportImage src={m.awayTeam.logo} alt="" className="w-6 h-6 object-contain" fallback="A" />
                      <span className="text-white text-sm">{m.awayTeam.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STANDINGS TAB */}
          {tab === "standings" && (
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 bg-white/5 flex gap-2 overflow-x-auto scrollbar-hide">
                {SUBTABS.map(st => (
                  <Link
                    key={st.id}
                    href={`/catalog/leagues/${league.id}?tab=standings&subtab=${st.id}${seasonParam ? '&season='+seasonParam : ''}`}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border ${subtab === st.id ? 'bg-[#ee2e24]/10 text-[#ee2e24] border-[#ee2e24]/30' : 'bg-transparent text-white/40 border-white/10 hover:border-white/20 hover:text-white'}`}
                  >
                    {st.label}
                  </Link>
                ))}
              </div>
              
              <div className="grid grid-cols-[2rem_1fr_repeat(5,2.5rem)_3rem] sm:grid-cols-[2.5rem_1fr_repeat(5,3rem)_3.5rem] gap-x-2 px-4 py-3 border-b border-white/10 text-[10px] sm:text-xs text-white/30 font-bold uppercase tracking-wider">
                <span className="text-center">#</span>
                <span>Команда</span>
                <span className="text-center">І</span>
                <span className="text-center">В</span>
                <span className="text-center">Н</span>
                <span className="text-center">П</span>
                <span className="text-center">Мячі</span>
                <span className="text-center text-white/50">О</span>
              </div>

              {displayedStandings.map((row, idx) => {
                const isTop4 = idx < 4;
                const isRelegation = idx > displayedStandings.length - 4;
                const accentColor = isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "transparent";
                const gd = row.goalsFor - row.goalsAgainst;
                
                return (
                  <div key={row.teamId} className="grid grid-cols-[2rem_1fr_repeat(5,2.5rem)_3rem] sm:grid-cols-[2.5rem_1fr_repeat(5,3rem)_3.5rem] gap-x-2 px-4 py-2.5 border-b border-white/5 last:border-0 hover:bg-white/[0.04] transition-colors items-center" style={{ borderLeft: `3px solid ${accentColor}` }}>
                    <span className="text-center text-xs sm:text-sm font-black" style={{ color: isTop4 ? "#3b82f6" : isRelegation ? "#ee2e24" : "rgba(255,255,255,0.4)" }}>
                      {idx + 1}
                    </span>
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded flex items-center justify-center flex-shrink-0">
                        <SportImage src={row.team.logo} alt={row.team.name} fallback={row.team.name.substring(0, 2).toUpperCase()} className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
                      </div>
                      <Link href={`/catalog/teams/${row.team.id}`} className="text-white text-xs sm:text-sm font-semibold truncate hover:text-[#ee2e24] transition-colors no-underline">
                        {row.team.name}
                      </Link>
                    </div>
                    <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.played}</span>
                    <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.won}</span>
                    <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.drawn}</span>
                    <span className="text-center text-xs sm:text-sm text-white/50 tabular-nums">{row.lost}</span>
                    <span className="text-center text-[10px] sm:text-xs text-white/40 tabular-nums whitespace-nowrap">{row.goalsFor}:{row.goalsAgainst}</span>
                    <span className="text-center text-xs sm:text-sm font-black text-white tabular-nums">{row.points}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* ARCHIVE TAB */}
          {tab === "archive" && (
            <div className="glass-card p-6">
              <h3 className="text-white font-bold mb-4">Архів сезонів</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {seasons.map(s => (
                  <Link
                    key={s.id}
                    href={`/catalog/leagues/${league.id}?season=${encodeURIComponent(s.name)}`}
                    className={`p-4 rounded-xl border text-center transition-all ${s.name === currentSeason.name ? 'border-[#ee2e24] bg-[#ee2e24]/10 text-white' : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10 hover:text-white hover:border-white/20'}`}
                  >
                    <div className="text-lg font-black">{s.name}</div>
                    {s.isCurrent && <div className="text-[#ee2e24] text-xs font-bold mt-1 uppercase">Поточний</div>}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar (Teams List) */}
        <div className="hidden lg:block space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-white font-bold flex items-center gap-2 mb-4"><Users className="h-4 w-4 text-[#ee2e24]" /> Команди ліги</h3>
            <div className="space-y-1.5 max-h-[800px] overflow-y-auto pr-1 scrollbar-thin">
              {league.teams.map((team) => (
                <Link key={team.id} href={`/catalog/teams/${team.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group">
                  <SportImage src={team.logo} alt={team.name} fallback="T" className="w-6 h-6 object-contain" />
                  <span className="text-white/70 text-sm group-hover:text-white transition-colors truncate">{team.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
