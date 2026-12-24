import { SportType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";
import TierListClient from "./TierListClient";

export const dynamic = "force-dynamic";

const log = createLogger("tier-list-page");

export const metadata = {
  title: "Тир-лист Клубів | MySports UA",
};

const FALLBACK_LOGO =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/1024px-No_image_available.svg.png";

export default async function TierListPage() {
  let clubs: { id: string; name: string; logo: string }[] = [];

  try {
    const teams = await prisma.team.findMany({
      where: {
        leagues: {
          some: {
            sportType: SportType.FOOTBALL,
          },
        },
      },
      take: 15,
      select: {
        id: true,
        name: true,
        logo: true,
      },
    });

    clubs = teams.map((t) => ({
      id: t.id,
      name: t.name,
      logo: t.logo || FALLBACK_LOGO,
    }));
  } catch (error) {
    log.error("Failed to fetch football clubs for tier list", { error });
  }

  return <TierListClient initialClubs={clubs} />;
}
