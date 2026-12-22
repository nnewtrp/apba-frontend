import { Container } from "@/components/foundations/container";
import { HeroBanner } from "@/components/hero-banner/hero-banner";
import { HomeGameCenter } from "@/components/home/game-center";
import { getHomeData } from "@/components/home/home-data";
import { HomeLatestNews } from "@/components/home/latest-news";
import { HomePlayerLeaders } from "@/components/home/player-leaders";
import { HomeSeasonalBanner } from "@/components/home/seasonal-banner";
import { HomeStandings } from "@/components/home/standings";
import { HomeTeamDirectory } from "@/components/home/team-directory";

export default async function Home() {
  const { season, teams, teamById, gameCenter, standings, articles, leaders, event } = await getHomeData();
  const split = articles.length && (standings.APL.length || standings.ACL.length);

  return (
    <main className="min-w-0">
      <HeroBanner
        headingAs="h1"
        eyebrow="ASEAN Professional Basketball Association"
        headline={"Basketball\nWithout Borders"}
        tagline="20 teams. 2 conferences. One league."
        highlightedText="One league"
        ctaLabel="Explore teams"
        ctaHref="/teams"
        backgroundImage="/images/hero/hero-background.png"
        foregroundImage="/images/hero/hero-players.png"
        removeLightBackdrop
      />
      <Container className="space-y-8 pt-6 pb-10 tablet-portrait:space-y-10 tablet-portrait:pt-8 tablet-portrait:pb-12">
        <HomeGameCenter gameCenter={gameCenter} teamById={teamById} />
        <div className={split ? "grid gap-8 desktop:grid-cols-[3fr_2fr]" : undefined}>
          <HomeStandings season={season} standings={standings} teamById={teamById} />
          <HomeLatestNews articles={articles} />
        </div>
        <HomePlayerLeaders leaders={leaders} />
        <HomeTeamDirectory teams={teams} />
        <HomeSeasonalBanner event={event} />
      </Container>
    </main>
  );
}
