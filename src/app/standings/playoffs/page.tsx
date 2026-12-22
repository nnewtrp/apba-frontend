import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { SeasonHero } from "@/components/hero-banner/season-hero";
import { standingsLabels } from "@/components/standings/labels";
import { PlayoffContent } from "@/components/standings/playoffs/playoff-content";

const labels = standingsLabels.en;
export const metadata: Metadata = { title: `${labels.playoffs} | APBA` };

export default function PlayoffBracketPage({ searchParams }: PageProps<"/standings/playoffs">) {
  return (
    <main className="min-w-0">
      <SeasonHero title={labels.playoffs} phase="Postseason" />
      <Container className="py-5 tablet-portrait:py-6 desktop:py-8">
        <Suspense fallback={<p role="status">Loading bracket…</p>}>
          <PlayoffContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
