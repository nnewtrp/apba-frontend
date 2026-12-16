import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamRoster } from "@/components/teams/profile/roster/team-roster";
import { teamProfileTabs } from "@/constants/team-profile-tabs";
import { isTeamId } from "@/utils/team-colors";

export function generateStaticParams() {
  return teamProfileTabs.flatMap(({ segment }) => segment ? [{ tab: segment }] : []);
}

async function getSelectedTab(params: PageProps<"/teams/[slug]/[tab]">["params"]) {
  const { tab } = await params;
  const selectedTab = teamProfileTabs.find(({ segment }) => segment === tab);

  if (!selectedTab) notFound();

  return selectedTab;
}

export async function generateMetadata({ params }: PageProps<"/teams/[slug]/[tab]">): Promise<Metadata> {
  const { label } = await getSelectedTab(params);
  return { title: label };
}

export default async function TeamTabPage({ params }: PageProps<"/teams/[slug]/[tab]">) {
  const { label, segment } = await getSelectedTab(params);
  if (segment === "roster") {
    const { slug } = await params;
    if (!isTeamId(slug)) notFound();

    return <TeamRoster slug={slug} />;
  }

  return <h2 className="font-semibold">{label}</h2>;
}
