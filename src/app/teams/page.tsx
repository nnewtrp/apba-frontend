import type { Metadata } from "next";
import { Container } from "@/components/foundations/container";
import { TeamDirectory } from "@/components/teams/team-directory";
import { getTeams } from "@/services/team-service";

export const metadata: Metadata = {
  title: "All Teams | APBA",
  description: "Explore all 20 APBA teams across the APL and ACL conferences.",
};

export default async function TeamsPage() {
  const teams = await getTeams();
  const directoryTeams = teams.map(({ slug, city, nickname, conference, colors, logos }) => ({
    slug, city, nickname, conference, primary: colors.primary.hex, logo: logos.minimal,
  }));

  return (
    <Container as="main" className="space-y-6 py-8 tablet-portrait:py-12">
      <header className="space-y-2">
        <h1 className="font-bold uppercase">All Teams</h1>
        <p className="text-body-md text-muted-foreground">{metadata.description}</p>
      </header>
      <TeamDirectory teams={directoryTeams} />
    </Container>
  );
}
