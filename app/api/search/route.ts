import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchApiQuerySchema } from "@/lib/validations/catalog";
import { createLogger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const log = createLogger("api-search");
const MAX_SEARCH_TERMS = 5;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawQuery = searchParams.get("q") ?? "";
    const parsed = searchApiQuerySchema.safeParse({ q: rawQuery });

    if (!parsed.success) {
      return NextResponse.json({ results: [] });
    }

    const query = parsed.data.q;
    const terms = query.split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_TERMS);

    const teamConditions = terms.map((term) => ({
      OR: [
        { name: { contains: term, mode: "insensitive" as const } },
        { shortName: { contains: term, mode: "insensitive" as const } },
      ],
    }));

    const playerConditions = terms.map((term) => ({
      name: { contains: term, mode: "insensitive" as const },
    }));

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
          team: { select: { id: true, name: true, logo: true } },
        },
      }),
    ]);

    const results = [
      ...teams.map((t) => ({
        id: t.id,
        type: "team" as const,
        title: t.name,
        subtitle: t.country ?? "Команда",
        image: t.logo,
        href: `/catalog/teams/${t.id}`,
      })),
      ...players.map((p) => ({
        id: p.id,
        type: "player" as const,
        title: p.name,
        subtitle: p.team?.name ? `${p.position} · ${p.team.name}` : p.position,
        image: p.image ?? p.team?.logo,
        href: p.team?.id ? `/catalog/teams/${p.team.id}/players/${p.id}` : "#",
      })),
    ];

    const normalizedQuery = query.toLowerCase();
    results.sort((a, b) => {
      const aStarts = a.title.toLowerCase().startsWith(normalizedQuery) ? -1 : 1;
      const bStarts = b.title.toLowerCase().startsWith(normalizedQuery) ? -1 : 1;
      return aStarts - bStarts;
    });

    return NextResponse.json({ results: results.slice(0, 15) });
  } catch (error) {
    log.error("Global search failed", { error });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
