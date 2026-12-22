import Image from "next/image";
import Link from "next/link";
import { ConferenceTheme } from "@/components/conference-theme";
import { BrandLogo } from "@/components/foundations/brand-logo";
import type { HomeData } from "./home-data";
import { SectionHeader } from "./section-header";

export function HomeTeamDirectory({ teams }: Pick<HomeData, "teams">) {
  if (!teams.length) return null;
  return (
    <section aria-labelledby="home-teams">
      <SectionHeader id="home-teams" title="Explore the Teams" href="/teams" action="View All Teams" />
      <div className="grid gap-4">
        {(["apl", "acl"] as const).map((conference) => {
          const members = teams.filter((team) => team.conference === conference);
          if (!members.length) return null;
          return (
            <ConferenceTheme theme={conference} key={conference}
              className="grid overflow-hidden rounded-card border border-border bg-card shadow-xs desktop:grid-cols-[8rem_1fr]">
              <h3 className="grid place-items-center border-t-4 border-accent bg-accent-soft py-2 desktop:border-t-0 desktop:border-l-4">
                <BrandLogo brand={conference} variant="compact" className="w-16 desktop:w-24" />
              </h3>
              <ul aria-label={`${conference.toUpperCase()} teams`} className="grid grid-cols-5 p-1 tablet-portrait:p-2 desktop:grid-cols-10">
                {members.map((team) => (
                  <li key={team.slug}>
                    <Link href={`/teams/${team.slug}`} aria-label={team.name}
                      className="group flex h-full flex-col items-center gap-1 rounded-default py-3 text-center font-heading text-caption font-semibold leading-ui text-card-foreground transition-colors hover:bg-accent-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-ring min-[22rem]:text-body-sm min-[25rem]:text-body-md tablet-portrait:gap-2 tablet-portrait:text-heading-5">
                      <Image {...team.logos.minimal} unoptimized alt={`${team.name} logo`}
                        className="size-10 object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105 tablet-portrait:size-14" />
                      {team.nickname}
                    </Link>
                  </li>
                ))}
              </ul>
            </ConferenceTheme>
          );
        })}
      </div>
    </section>
  );
}
