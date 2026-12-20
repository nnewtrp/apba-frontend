import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { gamesLabels } from "@/components/games/labels";
import { GamesContent } from "@/components/games/games-content";

const labels = gamesLabels.en;

export const metadata: Metadata = {
  title: `${labels.title} | APBA`,
};

export default function GamesPage({ searchParams }: PageProps<"/games">) {
  return (
    <main className="min-w-0">
      <header className="bg-apba-navy text-neutral-white">
        <Container className="flex flex-wrap items-center gap-x-4 gap-y-1 py-4 tablet-portrait:gap-x-5 tablet-portrait:py-5">
          <h1 className="font-promo uppercase">{labels.title}</h1>
          <p className="border-l-2 border-apba-gold pl-4 text-body-sm font-semibold leading-ui tablet-portrait:pl-5 tablet-portrait:text-body-md">
            {labels.phase}
          </p>
        </Container>
      </header>
      <Container className="py-5 tablet-portrait:py-6 desktop:py-8">
        <Suspense fallback={<p role="status">{labels.loading}</p>}>
          <GamesContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
