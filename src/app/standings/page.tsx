import type { Metadata } from "next";
import { DirectoryHero } from "@/components/hero-banner/directory-hero";

export const metadata: Metadata = {
  title: "Standings | APBA",
};

export default function StandingsPage() {
  return (
    <main>
      <DirectoryHero title="STANDINGS" />
    </main>
  );
}
