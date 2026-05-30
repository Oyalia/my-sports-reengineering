import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    // Basic fuzzy logic: split by spaces and construct a "contains" for each term
    const terms = query.split(/\s+/).filter(Boolean);

    // Build conditions for teams
    const teamConditions = terms.map((term) => ({
      OR: [
        { name: { contains: term, mode: "insensitive" as const } },
        { shortName: { contains: term, mode: "insensitive" as const } },
      ],
    }));

    // Build conditions for players
    const playerConditions = terms.map((term) => ({
      name: { contains: term, mode: "insensitive" as const },
    }));

    // Query databases in parallel
    const [teams, players] = await Promise.all([
      prisma.team.findMany({
        where: { AND: teamConditions },
        take: 10,
        select: {
          id: true,
          name: true,
          shortName: true,
          logo: true,
          country: true,
        },
      }),
      prisma.player.findMany({
        where: { AND: playerConditions },
        take: 10,
        select: {
          id: true,
          name: true,
          image: true,
          position: true,
          nationality: true,
          team: {
            select: { id: true, name: true, logo: true },
          },
        },
      }),
    ]);

    // Format the results into a unified global search response
    const results = [
      ...teams.map((t) => ({
        id: t.id,
        type: "team",
        title: t.name,
        subtitle: t.country ?? "Команда",
        image: t.logo,
        href: `/catalog/teams/${t.id}`,
      })),
      ...players.map((p) => ({
        id: p.id,
        type: "player",
        title: p.name,
        subtitle: p.team?.name ? `${p.position} · ${p.team.name}` : p.position,
        image: p.image ?? p.team?.logo,
        href: p.team?.id ? `/catalog/teams/${p.team.id}/players/${p.id}` : "#",
      })),
    ];

    // Simple manual sort to prioritize exact matches or closer matches if needed
    // (Optional: implement Levenshtein or just return as is since we matched all terms)
    results.sort((a, b) => {
      const aExact = a.title.toLowerCase().startsWith(query.toLowerCase()) ? -1 : 1;
      const bExact = b.title.toLowerCase().startsWith(query.toLowerCase()) ? -1 : 1;
      return aExact - bExact;
    });

    return NextResponse.json({ results: results.slice(0, 15) });
  } catch (error) {
    console.error("[API /search] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
