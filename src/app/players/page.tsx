import type { Metadata } from "next";
import { DirectoryHero } from "@/components/hero-banner/directory-hero";

export const metadata: Metadata = {
  title: "All Players | APBA",
};

export default function PlayersPage() {
  return (
    <main>
      <DirectoryHero title="ALL PLAYERS" />
    </main>
  );
}
