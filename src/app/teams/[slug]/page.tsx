import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/foundations/container";
import { getTeamProfileBySlug, getTeams } from "@/services/team-service";

export async function generateStaticParams() {
  const teams = await getTeams();
  return teams.map(({ slug }) => ({ slug }));
}

export default async function TeamProfilePage({ params }: PageProps<"/teams/[slug]">) {
  const { slug } = await params;
  const team = await getTeamProfileBySlug(slug);

  if (!team) notFound();

  return (
    <Container as="main" className="space-y-6 py-8 tablet-portrait:py-12">
      <Link href="/teams" className="text-body-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        All Teams
      </Link>
      <header className="flex flex-wrap items-center gap-5">
        <Image {...team.logos.minimal} alt="" unoptimized className="size-28 object-contain" />
        <div>
          <h1 className="font-bold">{team.name}</h1>
          <p className="text-muted-foreground">{team.country} · {team.conference.toUpperCase()}</p>
        </div>
      </header>
    </Container>
  );
}
