import Image from "next/image";
import Link from "next/link";
import { ConferenceTheme } from "@/components/conference-theme";
import type { LeagueStanding, Season, StandingsView, TeamStanding } from "@/types/regular-season";
import type { Team, TeamId } from "@/types/team";
import { formatGamesBehind, formatRecord, formatStreak, formatWinPercentage, getPlayoffPosition } from "@/utils/standings";
import { statistics, type StandingsLabels } from "./labels";
import { PositionMarker } from "./qualification";

type TableProps = {
  code: Exclude<StandingsView, "ALL">;
  rows: readonly (TeamStanding | LeagueStanding)[];
  teams: ReadonlyMap<TeamId, Team>;
  status: Season["status"];
  labels: StandingsLabels;
};

const themes = { APL: "apl", ACL: "acl", APBA: "apba" } as const;
const stickyRank = "sticky left-0 z-10";
const stickyTeam = "sticky left-(--rank-width) z-10 text-left border-r border-border";

function TableHeader({ code, labels }: Pick<TableProps, "code" | "labels">) {
  return (
    <thead className="text-xs font-semibold tracking-label text-accent-soft-foreground">
      <tr className="h-10 [&>th]:bg-accent-soft">
        <th scope="col" className={stickyRank} aria-label={labels.rank}>#</th>
        <th scope="col" className={`${stickyTeam} pl-1`} aria-label={labels.team}>TEAM</th>
        {code === "APBA" && <th scope="col" aria-label={labels.conferenceRank}>CONF RANK</th>}
        {statistics.map((stat) => (
          <th key={stat} scope="col" aria-label={labels.columns[stat]}>
            <abbr className="no-underline" title={labels.columns[stat]}>{stat}</abbr>
          </th>
        ))}
      </tr>
    </thead>
  );
}

type RowProps = Pick<TableProps, "labels" | "status"> & { row: TeamStanding | LeagueStanding; team: Team };

function TeamRow({ row, team, labels, status }: RowProps) {
  const overall = "leagueRank" in row;
  const rank = overall ? row.leagueRank : row.rank;
  const behind = overall ? row.leagueGamesBehind : row.gamesBehind;
  const position = getPlayoffPosition(row.rank);
  const separator = !overall && (row.rank === 2 || row.rank === 6);
  const streakColor = row.streak?.type === "win"
    ? "text-[color-mix(in_srgb,var(--status-success)_68%,var(--foreground))]"
    : row.streak ? "text-[color-mix(in_srgb,var(--status-error)_60%,var(--foreground))]" : "";

  return (
    <tr className={`h-13 [&>*]:bg-card hover:[&>*]:bg-surface-muted ${separator
      ? "[&>*]:border-b-2 [&>*]:border-muted-foreground/35"
      : "not-last:[&>*]:border-b not-last:[&>*]:border-border"}`}>
      <td className={`${stickyRank} font-semibold`}>
        <span className="absolute top-1/2 left-1 h-7 -translate-y-1/2">
          <PositionMarker conference={team.conference} position={position} />
        </span>
        {rank}
        <span className="sr-only"> {labels.positions[status][position]}</span>
      </td>
      <th scope="row" className={stickyTeam}>
        <Link
          href={`/teams/${team.slug}`}
          className="flex min-h-12 items-center gap-2 pr-2 pl-1 font-semibold leading-ui hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 tablet-portrait:gap-3"
        >
          <Image {...team.logos.minimal} unoptimized alt="" className="size-7 shrink-0 object-contain tablet-portrait:size-8" />
          <span lang="en">{team.name}</span>
        </Link>
      </th>
      {overall && <td className="font-medium">{team.conference.toUpperCase()} {row.rank}</td>}
      <td>{row.gamesPlayed}</td>
      <td className="font-semibold">{row.wins}</td>
      <td>{row.losses}</td>
      <td className="font-semibold">{formatWinPercentage(row.winPercentage)}</td>
      <td>{formatGamesBehind(behind, rank === 1)}</td>
      <td>{formatRecord(row.homeRecord)}</td>
      <td>{formatRecord(row.awayRecord)}</td>
      <td>{formatRecord(row.conferenceRecord)}</td>
      <td>{formatRecord(row.interconferenceRecord)}</td>
      <td>{formatRecord(row.lastTen)}</td>
      <td className={`font-bold ${streakColor}`}>{formatStreak(row.streak)}</td>
    </tr>
  );
}

export function StandingsTable({ code, rows, teams, status, labels }: TableProps) {
  const titleId = `standings-${code}`;
  return (
    <ConferenceTheme theme={themes[code]} className="overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <h2 id={titleId} className="bg-primary px-4 py-2.5 text-heading-4 font-bold text-primary-foreground tablet-portrait:px-5">
        {labels.tables[code]}
      </h2>
      <div role="region" aria-labelledby={titleId} tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2">
        <table
          aria-labelledby={titleId}
          className={`numeric-data w-full table-fixed border-separate border-spacing-0 text-center text-body-sm [--rank-width:2.75rem] [--team-width:9.75rem] tablet-portrait:[--rank-width:3.5rem] tablet-portrait:[--team-width:16rem] ${code === "APBA"
            ? "min-w-[57rem] tablet-portrait:min-w-[66rem]" : "min-w-[52rem] tablet-portrait:min-w-[60rem]"}`}
        >
          <colgroup>
            <col className="w-(--rank-width)" />
            <col className="w-(--team-width)" />
            {code === "APBA" && <col className="w-20 tablet-portrait:w-24" />}
            <col span={3} className="max-tablet-portrait:w-11" />
            <col span={statistics.length - 3} />
          </colgroup>
          <TableHeader code={code} labels={labels} />
          <tbody>
            {rows.map((row) => {
              const team = teams.get(row.teamId);
              if (!team) throw new Error(`Missing team for standings: ${row.teamId}`);
              return <TeamRow key={row.teamId} row={row} team={team} labels={labels} status={status} />;
            })}
          </tbody>
        </table>
      </div>
    </ConferenceTheme>
  );
}
