import type { Metadata } from "next";
import { Container } from "@/components/foundations/container";
import { DirectoryHero } from "@/components/hero-banner/directory-hero";
import { PlayersDirectory } from "@/components/players/players-directory";
import { getRosterAge, getTeamRoster } from "@/services/roster-service";
import { getTeams } from "@/services/team-service";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";

export const metadata: Metadata = {
  title: "All Players | APBA",
};

export default async function PlayersPage() {
  const teams = (await getTeams()).map(({ slug, name, logos, colors }) => ({
    slug, name, logo: logos.minimal, numberColor: getTeamTextColorOnWhite(colors.primary.hex),
  }));
  const players = teams.flatMap((team) =>
    getTeamRoster(team.slug).map(({ dateOfBirth, ...player }) => ({
      ...player, team, age: getRosterAge(dateOfBirth),
    })),
  );

  return (
    <main>
      <DirectoryHero title="ALL PLAYERS" />
      <Container className="py-6 tablet-portrait:py-8">
        <PlayersDirectory players={players} teams={teams} />
      </Container>
    </main>
  );
}
