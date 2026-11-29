import { HeroBanner } from "@/components/hero-banner/hero-banner";

export default function Home() {
  return (
    <main>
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
    </main>
  );
}
