import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeamIdentity } from "@/components/teams/profile/identity/team-identity";
import { TeamRoster } from "@/components/teams/profile/roster/team-roster";
import { TeamSchedule } from "@/components/teams/profile/schedule/team-schedule";
import { teamProfileTabs } from "@/constants/team-profile-tabs";
import { getTeamProfileBySlug } from "@/services/team-service";
import { isTeamId } from "@/utils/team-colors";

export function generateStaticParams() {
  return teamProfileTabs.flatMap(({ segment }) => segment ? [{ tab: segment }] : []);
}

function getSelectedTab(tab: string) {
  const selectedTab = teamProfileTabs.find(({ segment }) => segment === tab);

  if (!selectedTab) notFound();

  return selectedTab;
}

export async function generateMetadata({ params }: PageProps<"/teams/[slug]/[tab]">): Promise<Metadata> {
  const { tab } = await params;
  const { label } = getSelectedTab(tab);
  return { title: label };
}

export default function TeamTabPage(props: PageProps<"/teams/[slug]/[tab]">) {
  return (
    <Suspense fallback={<p role="status" className="text-muted-foreground">Loading team tab…</p>}>
      <TeamTabContent {...props} />
    </Suspense>
  );
}

async function TeamTabContent({ params, searchParams }: PageProps<"/teams/[slug]/[tab]">) {
  const { slug, tab } = await params;
  const { label, segment } = getSelectedTab(tab);

  if (segment === "schedule") {
    if (!isTeamId(slug)) notFound();

    return <TeamSchedule slug={slug} searchParams={searchParams} />;
  }

  if (segment === "identity") {
    const team = await getTeamProfileBySlug(slug);
    if (!team) notFound();

    return <TeamIdentity team={team} />;
  }

  if (segment === "roster") {
    if (!isTeamId(slug)) notFound();

    return <TeamRoster slug={slug} />;
  }

  return <h2 className="font-semibold">{label}</h2>;
}
