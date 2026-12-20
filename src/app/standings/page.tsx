import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { DirectoryHero } from "@/components/hero-banner/directory-hero";
import { standingsLabels } from "@/components/standings/labels";
import { StandingsContent } from "@/components/standings/standings-content";

const labels = standingsLabels.en;

export const metadata: Metadata = {
  title: `${labels.title} | APBA`,
};

export default function StandingsPage({ searchParams }: PageProps<"/standings">) {
  return (
    <main className="min-w-0">
      <DirectoryHero title={labels.title.toUpperCase()} />
      <Container className="py-5 tablet-portrait:py-6 desktop:py-8">
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <StandingsContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
