import { notFound } from "next/navigation";
import { Suspense } from "react";
import { overviewLabels } from "@/components/teams/profile/overview/labels";
import { TeamOverview } from "@/components/teams/profile/overview/team-overview";
import { getTeamOverviewBySlug } from "@/services/team-overview-service";

export default function TeamOverviewPage({ params }: PageProps<"/teams/[slug]">) {
  return (
    <Suspense fallback={<p role="status" className="text-muted-foreground">{overviewLabels.en.loading}</p>}>
      <TeamOverviewContent params={params} />
    </Suspense>
  );
}

async function TeamOverviewContent({ params }: Pick<PageProps<"/teams/[slug]">, "params">) {
  const { slug } = await params;
  const overview = await getTeamOverviewBySlug(slug);
  if (!overview) notFound();

  return <TeamOverview {...overview} />;
}
