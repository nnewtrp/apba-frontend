import type { Metadata } from "next";
import { Container } from "@/components/foundations/container";
import { DirectoryHero } from "@/components/hero-banner/directory-hero";
import { TeamDirectory } from "@/components/teams/team-directory";
import { getTeams } from "@/services/team-service";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";

export const metadata: Metadata = {
  title: "All Teams | APBA",
  description: "Explore all 20 APBA teams across the APL and ACL conferences.",
};

export default async function TeamsPage() {
  const teams = await getTeams();
  const directoryTeams = teams.map(({ slug, city, nickname, conference, colors, logos }) => ({
    slug, city, nickname, conference, primary: colors.primary.hex, logo: logos.minimal,
    nicknameColor: getTeamTextColorOnWhite(colors.primary.hex),
  }));

  return (
    <main>
      <DirectoryHero title="ALL TEAMS" />
      <Container className="py-6 tablet-portrait:py-8">
        <TeamDirectory teams={directoryTeams} />
      </Container>
    </main>
  );
}
