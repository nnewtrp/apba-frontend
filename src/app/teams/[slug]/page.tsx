import { notFound } from "next/navigation";
import { TeamOverview } from "@/components/teams/profile/overview/team-overview";
import { getTeamOverviewBySlug } from "@/services/team-overview-service";

export default async function TeamOverviewPage({ params }: PageProps<"/teams/[slug]">) {
  const { slug } = await params;
  const overview = await getTeamOverviewBySlug(slug);
  if (!overview) notFound();

  return <TeamOverview {...overview} />;
}
