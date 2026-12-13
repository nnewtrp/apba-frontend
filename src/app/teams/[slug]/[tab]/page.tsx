import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { teamProfileTabs } from "@/constants/team-profile-tabs";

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
  const { label } = await getSelectedTab(params);
  return <h2 className="font-semibold">{label}</h2>;
}
