import Link from "next/link";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import { findSeason, getSeasonOptions, seasonMetadata } from "@/services/season-service";
import { getTeams } from "@/services/team-service";
import type { Game } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import { defaultFilters, scheduleHref, statuses, venues, type ScheduleFilters } from "./schedule-filters";
import { ScheduleGroup } from "./schedule-group";
import { TeamScheduleToolbar } from "./team-schedule-toolbar";

type ScheduleProps = Pick<PageProps<"/teams/[slug]/[tab]">, "searchParams"> & { slug: TeamId };
type ClubGame = Exclude<Game, { phase: "all-star" }>;

function groupGames(fixtures: ClubGame[], slug: TeamId, { status, venue }: ScheduleFilters) {
  const months = new Map<string, ClubGame[]>();
  const series = new Map<string, ClubGame[]>();

  // getGames supplies published fixtures in tipoff order. Keep that order within each local month or series.
  for (const game of fixtures) {
    if (status === "upcoming" && game.status !== "scheduled") continue;
    if (status === "results" && game.status !== "final") continue;
    if (venue === "home" && game.homeTeamId !== slug) continue;
    if (venue === "away" && game.awayTeamId !== slug) continue;

    const groups = game.phase === "playoffs" ? series : months;
    const key = game.phase === "playoffs" ? game.seriesId : game.localDate.slice(0, 7);
    const group = groups.get(key);
    if (group) group.push(game);
    else groups.set(key, [game]);
  }
  return { months, series };
}

export async function TeamSchedule({ slug, searchParams }: ScheduleProps) {
  const [query, seasons, teams] = await Promise.all([searchParams, getSeasonOptions(), getTeams()]);
  const { currentSeasonId } = seasonMetadata;
  const season = findSeason(query.season)?.seasonId ?? currentSeasonId;
  const defaults = defaultFilters(season, currentSeasonId);
  const selected = {
    season,
    status: statuses.find((value) => value === query.status) ?? defaults.status,
    venue: venues.find((value) => value === query.venue) ?? defaults.venue,
  };
  const fixtures = (await getGames({ teamId: slug, seasonId: season })).filter((game) => game.phase !== "all-star");
  const now = Date.parse(APBA_MOCK_CLOCK.currentDateTime);
  const nextGame = fixtures.find((game) => game.status === "scheduled" && Date.parse(game.tipoffAt) >= now);
  const { months, series } = groupGames(fixtures, slug, selected);
  const teamById = new Map(teams.map((team) => [team.slug, team]));

  return (
    <div className="space-y-5 tablet-portrait:space-y-6">
      <div className="flex flex-col gap-3 tablet-portrait:flex-row tablet-portrait:flex-wrap tablet-portrait:items-center tablet-portrait:justify-between">
        <h2 className="font-bold uppercase">Schedule</h2>
        <TeamScheduleToolbar slug={slug} selected={selected} seasons={seasons} currentSeasonId={currentSeasonId} />
      </div>
      {[...months].map(([month, games]) => (
        <ScheduleGroup key={month} games={games} slug={slug} teams={teamById} nextGameId={nextGame?.gameId} />
      ))}
      {series.size > 0 && (
        <section aria-labelledby="playoffs" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="playoffs" className="font-bold uppercase">Playoffs</h2>
            <Link href={`/standings/playoffs?season=${season}`}
              className="rounded-sm text-body-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
              View Playoff Bracket
            </Link>
          </div>
          {[...series].map(([id, games]) => (
            <ScheduleGroup key={id} games={games} slug={slug} teams={teamById} />
          ))}
        </section>
      )}
      {!months.size && !series.size && (
        <div className="rounded-card border border-border bg-surface px-4 py-10 text-center">
          <p role="status" className="font-semibold">
            {selected.status === "upcoming" ? "No upcoming games." : "No games match the selected filters."}
          </p>
          {fixtures.length > 0 && (
            <Link scroll={false} href={scheduleHref(slug, { season, status: "all", venue: "all" })}
              className="mt-3 inline-block py-2 text-body-sm font-semibold underline underline-offset-4">
              Reset Filters
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
