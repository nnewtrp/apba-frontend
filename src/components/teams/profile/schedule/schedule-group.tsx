import Image from "next/image";
import Link from "next/link";
import { GameTypeBadge } from "@/components/games/game-type-badge";
import { gameResultIndicators, statusIndicatorClasses } from "@/constants/theme";
import { getArenaLocation } from "@/services/team-service";
import type { Game } from "@/types/regular-season";
import type { Team, TeamId } from "@/types/team";
import { formatCalendarDate, formatTipoff, formatVenueZone } from "@/utils/games";

type ClubGame = Exclude<Game, { phase: "all-star" }>;
type GroupProps = {
  games: readonly ClubGame[];
  slug: TeamId;
  teams: ReadonlyMap<TeamId, Team>;
  nextGameId?: string;
};

function TimeOrResult({ game, slug }: { game: ClubGame; slug: TeamId }) {
  if (game.status === "scheduled") {
    return (
      <time dateTime={game.tipoffAt}>
        <span className="game-score text-heading-5 font-bold">{formatTipoff(game.tipoffAt, "en", game.venueTimeZone)}</span>
        <span className="block text-caption text-muted-foreground">{formatVenueZone(game.tipoffAt, "en", game.venueTimeZone)}</span>
      </time>
    );
  }

  const won = game.winnerTeamId === slug;
  const home = game.homeTeamId === slug;
  const badge = statusIndicatorClasses[gameResultIndicators[won ? "win" : "loss"]];
  return (
    <>
      <span className="inline-flex items-center gap-1.5">
        <abbr title={won ? "Win" : "Loss"}
          className={`w-6 rounded-sm py-0.5 text-center text-caption font-bold no-underline ${badge} ${won ? "text-neutral-midnight-navy" : "text-neutral-white"}`}>
          {won ? "W" : "L"}
        </abbr>
        <span className="game-score text-heading-5 font-bold">
          {home ? game.homeScore : game.awayScore}–{home ? game.awayScore : game.homeScore}
        </span>
      </span>
      {game.overtimePeriods > 0 && (
        <span className="block text-caption font-medium text-muted-foreground">{game.overtimePeriods > 1 ? game.overtimePeriods : ""}OT</span>
      )}
    </>
  );
}

function TeamScheduleGameRow({ game, slug, teams, nextGameId }: Omit<GroupProps, "games"> & { game: ClubGame }) {
  const home = game.homeTeamId === slug;
  const opponent = teams.get(home ? game.awayTeamId : game.homeTeamId);
  if (!opponent) throw new Error(`Missing opponent for ${game.gameId}`);
  const location = getArenaLocation(game.venue);
  const playoff = game.phase === "playoffs";

  return (
    <tr className="border-t border-border max-tablet-portrait:grid max-tablet-portrait:grid-cols-[auto_minmax(0,1fr)_auto] max-tablet-portrait:items-center max-tablet-portrait:gap-2 max-tablet-portrait:p-4 tablet-portrait:[&>td]:py-3">
      <td className="col-span-2 font-semibold tablet-portrait:pl-3 desktop:pl-5">
        <time dateTime={game.localDate}>{formatCalendarDate(game.localDate, "en", { weekday: "short", day: "numeric", month: "short" })}</time>
        {game.gameId === nextGameId && (
          <span className="ml-2 inline-block rounded-sm bg-team-primary px-1.5 py-0.5 text-caption text-team-on-primary tablet-portrait:mt-1 tablet-portrait:ml-0 tablet-portrait:block tablet-portrait:w-fit">Next Game</span>
        )}
      </td>
      <td className="col-span-2 row-start-2 tablet-portrait:pr-2">
        <div className="flex items-center gap-1.5 desktop:gap-3">
          <span className="w-5 shrink-0 text-center text-muted-foreground">{home ? "vs." : "@"}</span>
          <Link href={`/teams/${opponent.slug}`}
            className="flex min-w-0 items-center gap-2 rounded-sm font-semibold leading-ui wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
            <Image {...opponent.logos.minimal} alt="" unoptimized className="size-8 shrink-0 object-contain tablet-landscape:size-10" />
            {opponent.name}
          </Link>
        </div>
      </td>
      <td className="col-start-3 row-start-1 text-right tablet-portrait:text-center">
        <span className="inline-block rounded-sm bg-surface-muted px-2 py-1 text-caption font-semibold">{home ? "Home" : "Away"}</span>
      </td>
      <td className={`text-caption tablet-portrait:px-2 tablet-landscape:text-body-sm ${playoff ? "col-span-full row-start-4" : "col-span-2 col-start-2 row-start-3"}`}>
        {game.venue}
        {location && <span className="block text-caption text-muted-foreground">{location}</span>}
      </td>
      <td className={`row-start-3 tablet-portrait:text-center ${playoff ? "col-span-full" : "col-start-1"}`}>
        <GameTypeBadge game={game} locale="en" />
        {playoff && <span className="ml-2 text-caption font-semibold tablet-portrait:mt-1 tablet-portrait:ml-0 tablet-portrait:block">Game {game.seriesGameNumber}</span>}
      </td>
      <td className="col-start-3 row-start-2 text-right whitespace-nowrap tablet-portrait:pr-3 desktop:pr-5">
        <TimeOrResult game={game} slug={slug} />
      </td>
    </tr>
  );
}

export function ScheduleGroup({ games, ...props }: GroupProps) {
  const first = games[0];
  const title = first.phase === "playoffs" ? first.playoffStageLabel
    : formatCalendarDate(first.localDate, "en", { month: "long", year: "numeric" });
  const id = `schedule-${first.phase === "playoffs" ? first.seriesId : first.localDate.slice(0, 7)}`;

  return (
    <section className="overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <h3 id={id} className="bg-team-primary px-4 py-2 text-heading-4 font-bold text-team-on-primary desktop:px-5">{title}</h3>
      <table aria-labelledby={id} className="w-full table-fixed text-left text-body-sm tabular-nums max-tablet-portrait:block">
        <thead className="bg-surface-muted text-caption text-muted-foreground max-tablet-portrait:sr-only">
          <tr className="h-9 [&>th]:font-semibold">
            <th scope="col" className="w-[15%] pl-3 desktop:pl-5">Date</th>
            <th scope="col" className="w-[25%]">Opponent</th>
            <th scope="col" className="w-[11%] text-center">Home/Away</th>
            <th scope="col" className="px-2">Venue</th>
            <th scope="col" className="w-[14%] text-center">Game Type</th>
            <th scope="col" className="w-[15%] pr-3 text-right desktop:pr-5">Time / Result</th>
          </tr>
        </thead>
        <tbody className="max-tablet-portrait:block">
          {games.map((game) => <TeamScheduleGameRow key={game.gameId} game={game} {...props} />)}
        </tbody>
      </table>
    </section>
  );
}
