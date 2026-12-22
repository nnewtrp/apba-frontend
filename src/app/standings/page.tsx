import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { SeasonHero } from "@/components/hero-banner/season-hero";
import { standingsLabels } from "@/components/standings/labels";
import { StandingsContent } from "@/components/standings/standings-content";

const labels = standingsLabels.en;

export const metadata: Metadata = {
  title: `${labels.title} | APBA`,
};

export default function StandingsPage({ searchParams }: PageProps<"/standings">) {
  return (
    <main className="min-w-0">
      <SeasonHero title={labels.title} phase={labels.phase} />
      <Container className="py-5 tablet-portrait:py-6 desktop:py-8">
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <StandingsContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
