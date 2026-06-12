import { prisma } from "@/lib/prisma";
import TierListClient from "./TierListClient";
import { SportType } from "@prisma/client";

export const metadata = {
  title: "Тир-лист Клубів | MySports UA",
};

export default async function TierListPage() {
  // Fetch top 15 football clubs by some metric, or just grab from popular leagues
  const teams = await prisma.team.findMany({
    where: {
      leagues: {
        some: {
          sportType: SportType.FOOTBALL
        }
      }
    },
    take: 15,
    select: {
      id: true,
      name: true,
      logo: true,
    }
  });

  // Map to the format expected by the client
  const clubs = teams.map(t => ({
    id: t.id,
    name: t.name,
    logo: t.logo || "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/1024px-No_image_available.svg.png",
  }));

  return <TierListClient initialClubs={clubs} />;
}
