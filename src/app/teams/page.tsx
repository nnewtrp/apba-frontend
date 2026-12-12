import type { Metadata } from "next";
import { Container } from "@/components/foundations/container";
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
      <header className="bg-apba-navy text-neutral-white">
        <Container>
          <div className="flex min-h-39 flex-col justify-center gap-2 py-5 tablet-portrait:min-h-46 tablet-portrait:py-6 desktop:min-h-52">
            <p className="text-xs leading-ui font-semibold tracking-label tablet-portrait:text-sm">
              ASEAN PROFESSIONAL BASKETBALL ASSOCIATION
            </p>
            <span aria-hidden="true" className="h-0.5 w-8 bg-apba-gold tablet-portrait:w-10" />
            <h1 className="font-promo text-display-xl">ALL TEAMS</h1>
            <p className="text-xs leading-ui font-semibold tracking-label tablet-portrait:text-sm desktop:text-base">
              20 TEAMS. 2 CONFERENCES. <span className="text-apba-gold">ONE LEAGUE.</span>
            </p>
          </div>
        </Container>
      </header>
      <Container className="py-6 tablet-portrait:py-8">
        <TeamDirectory teams={directoryTeams} />
      </Container>
    </main>
  );
}
