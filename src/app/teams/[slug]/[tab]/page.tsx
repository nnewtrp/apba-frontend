import { notFound } from "next/navigation";
import { teamProfileTabs } from "@/constants/team-profile-tabs";

export function generateStaticParams() {
  return teamProfileTabs.flatMap(({ segment }) => segment ? [{ tab: segment }] : []);
}

export default async function TeamTabPage({ params }: PageProps<"/teams/[slug]/[tab]">) {
  const { tab } = await params;
  const selectedTab = teamProfileTabs.find(({ segment }) => segment === tab);

  if (!selectedTab) notFound();

  return <h2 className="font-semibold">{selectedTab.label}</h2>;
}
