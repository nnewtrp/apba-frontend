import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { gamesLabels } from "@/components/games/labels";
import { gameCategoryThemes } from "@/constants/theme";
import type { Game } from "@/types/regular-season";
import { formatCalendarDate, formatTipoff, formatVenueZone, gamesHref } from "@/utils/games";
import { GameCarousel } from "./game-carousel";
import type { HomeData, HomeTeams } from "./home-data";

const labels = gamesLabels.en;
const themes = {
  APL: gameCategoryThemes.apl, ACL: gameCategoryThemes.acl, INT: gameCategoryThemes.interleague,
  ASG: "apba", APBA: "apba",
} as const;

function scheduleHref(game: Game) {
  return gamesHref({ seasonId: game.seasonId, date: game.localDate, competition: "ALL" });
}

function GameSide({ game, side, teams }: { game: Game; side: "away" | "home"; teams: HomeTeams }) {
  const away = side === "away";
  const score = away ? game.awayScore : game.homeScore;
  const teamId = away ? game.awayTeamId : game.homeTeamId;
  const team = teamId && teams.get(teamId);
  const allStar = game.phase === "all-star";
  const participant = allStar && (away ? game.awayParticipantId : game.homeParticipantId);
  const winner = allStar ? game.winnerParticipantId === participant : game.winnerTeamId === teamId;
  const name = allStar ? (away ? game.awayParticipantLabel : game.homeParticipantLabel) : team?.nickname;

  return (
    <>
      <span className={`flex min-h-9 items-center gap-2 text-body-sm leading-ui wrap-anywhere ${winner ? "font-bold" : "font-medium"}`}>
        <span className="sr-only">{labels[side]} </span>
        {participant && <BrandLogo brand={participant === "apl-all-stars" ? "apl" : "acl"} variant="compact" alt="" className="w-8 shrink-0" />}
        {team && <Image {...team.logos.minimal} alt="" unoptimized className="size-8 shrink-0 object-contain" />}
        {name}
      </span>
      {score !== null && (
        <span className={`game-score text-right text-heading-3 ${winner ? "font-extrabold" : "font-medium text-muted-foreground"}`}>
          {score}
        </span>
      )}
    </>
  );
}

function HomeGameCard({ game, teams }: { game: Game; teams: HomeTeams }) {
  const theme = themes[game.category];
  const overtime = game.overtimePeriods;
  return (
    <li className="snap-start">
      <Link
        href={scheduleHref(game)} prefetch={false}
        className="block h-full rounded-card border border-border bg-card px-3 py-3 text-card-foreground shadow-xs hover:border-ring focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring desktop:px-4"
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-2 text-caption font-semibold">
          <span data-theme={theme} className={`rounded-sm bg-primary px-2 py-0.5 font-bold tracking-label ${theme === "apba" ? "text-apba-gold" : "text-primary-foreground"}`}>
            {game.category === "INT" ? <abbr title="Interconference" className="no-underline">INT</abbr> : game.category}
          </span>
          <time dateTime={game.localDate} className="text-muted-foreground">
            {formatCalendarDate(game.localDate, "en", { weekday: "short", day: "numeric", month: "short" })}
          </time>
          <span className="ml-auto">
            {game.status === "final" ? labels.final : labels.scheduled}
            {overtime ? ` / ${overtime > 1 ? overtime : ""}OT` : ""}
          </span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 pt-2">
          <GameSide game={game} side="away" teams={teams} />
          <GameSide game={game} side="home" teams={teams} />
          {game.status === "scheduled" && (
            <time dateTime={game.tipoffAtUtc} className="col-start-2 row-span-2 row-start-1 text-right">
              <span className="sr-only">{labels.tipoff} </span>
              <span className="game-score block text-heading-3 font-bold">{formatTipoff(game.tipoffAtUtc, "en", game.venueTimeZone)}</span>
              <span className="block text-caption text-muted-foreground">{formatVenueZone(game.tipoffAtUtc, "en", game.venueTimeZone)}</span>
            </time>
          )}
        </div>
      </Link>
    </li>
  );
}

export function HomeGameCenter({ gameCenter, teamById }: Pick<HomeData, "gameCenter" | "teamById">) {
  const { all, results, upcoming } = gameCenter;
  if (!all.length) return null;

  const cards = new Map([...results, ...upcoming].map((game) =>
    [game.gameId, <HomeGameCard key={game.gameId} game={game} teams={teamById} />],
  ));
  const cardFor = (game: Game) => cards.get(game.gameId);
  return (
    <GameCarousel
      scheduleHref={scheduleHref(upcoming[0] ?? results[0])}
      views={{ all: all.map(cardFor), results: results.map(cardFor), upcoming: upcoming.map(cardFor) }}
    />
  );
}
