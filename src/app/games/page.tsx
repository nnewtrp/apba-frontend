import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { gamesLabels } from "@/components/games/labels";
import { GamesContent, selectedPhase } from "@/components/games/games-content";
import { SeasonHero } from "@/components/hero-banner/season-hero";

const labels = gamesLabels.en;

export const metadata: Metadata = {
  title: `${labels.title} | APBA`,
};

async function GamesHero({ searchParams }: Pick<PageProps<"/games">, "searchParams">) {
  const phase = selectedPhase(await searchParams);
  return <SeasonHero title={labels.heroTitle} phase={phase ? labels.phases[phase] : labels.allPhases} />;
}

export default function GamesPage({ searchParams }: PageProps<"/games">) {
  return (
    <main className="min-w-0">
      <Suspense fallback={<SeasonHero title={labels.heroTitle} phase={labels.allPhases} />}>
        <GamesHero searchParams={searchParams} />
      </Suspense>
      <Container className="py-5 tablet-portrait:py-6 desktop:py-8">
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <GamesContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
