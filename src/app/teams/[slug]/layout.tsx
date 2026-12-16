import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Container } from "@/components/foundations/container";
import { TeamHero } from "@/components/teams/profile/team-hero";
import { TeamProfileTabs } from "@/components/teams/profile/team-profile-tabs";
import { TeamTheme } from "@/components/teams/team-theme";
import { selectTeamAssetV19 } from "@/libs/team-logos/selection.mjs";
import { getTeamProfileBySlug, getTeams } from "@/services/team-service";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";

const getProfile = cache(getTeamProfileBySlug);

export async function generateStaticParams() {
  const teams = await getTeams();
  return teams.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: LayoutProps<"/teams/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const team = await getProfile(slug);

  if (!team) return { title: { absolute: "Page Not Found | APBA" } };

  const { src, width, height } = selectTeamAssetV19(team.slug, "minimal", "white", 256).asset;

  return {
    title: {
      default: `${team.name} - Overview`,
      template: `${team.name} - %s`,
    },
    icons: {
      icon: { url: src, type: "image/webp", sizes: `${width}x${height}` },
    },
  };
}

export default function TeamProfileLayout(props: LayoutProps<"/teams/[slug]">) {
  return (
    <Suspense fallback={
      <Container as="main" className="py-6 tablet-portrait:py-8">
        <p role="status" className="text-muted-foreground">Loading team profile…</p>
      </Container>
    }>
      <TeamProfileContent {...props} />
    </Suspense>
  );
}

async function TeamProfileContent({ params, children }: LayoutProps<"/teams/[slug]">) {
  const { slug } = await params;
  const team = await getProfile(slug);

  if (!team) notFound();

  return (
    <TeamTheme team={team.id}>
      <main>
        <TeamHero team={team} />
        <TeamProfileTabs slug={team.slug} activeColor={getTeamTextColorOnWhite(team.colors.primary.hex)} />
        <Container className="py-6 tablet-portrait:py-8">{children}</Container>
      </main>
    </TeamTheme>
  );
}
