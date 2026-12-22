import Link from "next/link";
import { isCategory, isDate, isGamePhase } from "@/schemas/regular-season";
import { getGamesForDate } from "@/services/games-calendar-service";
import { findSeason, getSeasonOptions, hasPublishedPlayoffs, resolveSeason, seasonMetadata } from "@/services/season-service";
import { getTeams } from "@/services/team-service";
import { defaultGamesDate, formatCalendarDate, gamesHref, type GamesSelection } from "@/utils/games";
import { GameCard } from "./game-card";
import { gamesLabels, type GamesLocale } from "./labels";
import { GamesControls } from "./games-controls";

type ContentProps = Pick<PageProps<"/games">, "searchParams"> & { locale?: GamesLocale };

export function selectedPhase(query: Awaited<ContentProps["searchParams"]>) {
  return isGamePhase(query.phase) ? query.phase : query.competition === "ASG" ? "all-star"
    : query.competition === "APBA" ? "playoffs" : undefined;
}

export async function GamesContent({ searchParams, locale = "en" }: ContentProps) {
  const [query, options, teams] = await Promise.all([searchParams, getSeasonOptions(), getTeams()]);
  const { currentSeasonId } = seasonMetadata;
  const seasons = options.map(({ value }) => {
    const season = resolveSeason(value);
    const { seasonId, label, startDate, regularSeasonEndDate, allStarDate } = season;
    const playoffCompletedDate = hasPublishedPlayoffs(season) ? season.playoffCompletedDate : undefined;
    return { seasonId, label, startDate, regularSeasonEndDate, allStarDate, playoffCompletedDate, endDate: season.endDate };
  });
  const selectedId = findSeason(query.season)?.seasonId ?? currentSeasonId;
  const season = seasons.find((item) => item.seasonId === selectedId)!;
  const phase = selectedPhase(query);
  const selection: GamesSelection = {
    seasonId: season.seasonId, phase,
    date: isDate(query.date) && query.date >= season.startDate && query.date <= season.endDate
      ? query.date : defaultGamesDate(season, currentSeasonId, phase),
    competition: isCategory(query.competition) && query.competition !== "ASG" ? query.competition : "ALL",
    teamId: teams.find(({ slug }) => slug === query.team)?.slug,
  };
  const { games, dates, previous, next } = await getGamesForDate(selection);
  const teamById = new Map(teams.map((team) => [team.slug, team]));
  const labels = gamesLabels[locale];
  const clear = phase || selection.teamId || selection.competition !== "ALL";

  return (
    <div lang={locale}>
      <GamesControls
        selected={selection} seasons={seasons} currentSeasonId={currentSeasonId} dates={dates}
        teams={teams.map(({ slug, name }) => ({ slug, name }))} locale={locale}
      />
      <section aria-labelledby="games-date" className="mt-5 tablet-portrait:mt-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="games-date" aria-live="polite" className="text-heading-3 font-bold">
            <time dateTime={selection.date}>{formatCalendarDate(selection.date, locale, { dateStyle: "full" })}</time>
          </h2>
          <span className="text-caption font-medium text-muted-foreground tablet-portrait:text-body-sm">{labels.timeZone}</span>
        </div>
        {games.length ? (
          <div className="grid gap-4 tablet-portrait:auto-rows-fr tablet-portrait:grid-cols-2 desktop:gap-5">
            {games.map((game) => <GameCard key={game.gameId} game={game} teams={teamById} locale={locale} />)}
          </div>
        ) : (
          <div className="rounded-card border border-border bg-surface px-4 py-10 text-center">
            <p role="status" className="font-semibold">{phase === "playoffs" && !season.playoffCompletedDate ? labels.noPlayoffs : labels.noGames}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-x-5 text-body-sm font-medium text-muted-foreground [&>a]:py-2 [&>a]:underline [&>a]:underline-offset-4">
              {previous && <Link scroll={false} href={gamesHref({ ...selection, date: previous })}>{labels.previousGame}</Link>}
              {next && <Link scroll={false} href={gamesHref({ ...selection, date: next })}>{labels.nextGame}</Link>}
              {clear && <Link scroll={false} href={gamesHref({ ...selection, phase: undefined, teamId: undefined, competition: "ALL" })}>{labels.clear}</Link>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
