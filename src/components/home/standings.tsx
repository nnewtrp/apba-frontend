import Image from "next/image";
import Link from "next/link";
import { ConferenceTheme } from "@/components/conference-theme";
import { standingsLabels } from "@/components/standings/labels";
import { PositionMarker, QualificationLegend } from "@/components/standings/qualification";
import type { ConferenceCode, TeamStanding } from "@/types/regular-season";
import { formatWinPercentage } from "@/utils/standings";
import type { HomeData, HomeTeams } from "./home-data";
import { SectionHeader } from "./section-header";

const labels = standingsLabels.en;
const conferences = { APL: "apl", ACL: "acl" } as const;

function HomeStandingsTable({ code, rows, teams }: {
  code: ConferenceCode;
  rows: readonly TeamStanding[];
  teams: HomeTeams;
}) {
  return (
    <ConferenceTheme theme={conferences[code]} className="overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <h3 id={`home-${code}`} className="bg-primary px-4 py-2 text-heading-4 font-bold text-primary-foreground">
        {labels.tables[code]}
      </h3>
      <table aria-labelledby={`home-${code}`} className="numeric-data w-full text-center text-body-sm">
        <thead className="bg-accent-soft text-caption font-bold tracking-label text-accent-soft-foreground">
          <tr className="h-8">
            <th scope="col" aria-label={labels.rank} className="w-10 pl-2">#</th>
            <th scope="col" className="text-left uppercase">{labels.team}</th>
            {(["W", "L", "PCT"] as const).map((stat) => (
              <th key={stat} scope="col" aria-label={labels.columns[stat]} className="w-[12%] px-1 last:w-[17%] last:pr-3">
                <abbr className="no-underline" title={labels.columns[stat]}>{stat}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 6).map((row) => {
            const team = teams.get(row.teamId);
            if (!team) return null;
            const { isFinal, zone } = row.qualification;
            return (
              <tr key={row.teamId} className={`hover:bg-surface-muted ${row.conferenceRank === 2 ? "border-b-2 border-muted-foreground/35" : "border-border not-last:border-b"}`}>
                <td className="relative pl-2 font-semibold">
                  <span className="absolute top-1/2 left-1 h-7 -translate-y-1/2">
                    <PositionMarker conference={team.conference} position={zone} />
                  </span>
                  {row.conferenceRank}
                  <span className="sr-only"> {labels.positions[isFinal ? "completed" : "in-progress"][zone]}</span>
                </td>
                <th scope="row" className="text-left">
                  <Link href={`/teams/${team.slug}`} className="flex min-h-12 items-center gap-2 rounded-sm pr-1 font-semibold leading-ui hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                    <Image {...team.logos.minimal} alt="" unoptimized className="size-7 shrink-0 object-contain tablet-portrait:size-8" />
                    {team.nickname}
                  </Link>
                </th>
                <td className="font-semibold">{row.wins}</td>
                <td>{row.losses}</td>
                <td className="pr-3 font-semibold">{formatWinPercentage(row.winPercentage)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ConferenceTheme>
  );
}

export function HomeStandings({ season, standings, teamById }: Pick<HomeData, "season" | "standings" | "teamById">) {
  const codes = (["APL", "ACL"] as const).filter((code) => standings[code].length);
  if (!codes.length) return null;

  return (
    <section aria-labelledby="home-standings" className="min-w-0">
      <SectionHeader id="home-standings" title="Standings" href="/standings" action="View Full Standings">
        <span className="text-body-sm font-semibold text-muted-foreground">{season.label}</span>
      </SectionHeader>
      <div className="mb-3 grid gap-4 tablet-portrait:grid-cols-2">
        {codes.map((code) => <HomeStandingsTable key={code} code={code} rows={standings[code]} teams={teamById} />)}
      </div>
      <QualificationLegend view={codes.length === 2 ? "ALL" : codes[0]} labels={labels}
        final={codes.every((code) => standings[code].every((row) => row.qualification.isFinal))} />
    </section>
  );
}
