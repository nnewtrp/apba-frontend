import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { gameCategoryThemes, gameStatusIndicators, statusIndicatorClasses } from "@/constants/theme";
import type { Game } from "@/types/regular-season";
import type { Team, TeamId } from "@/types/team";
import { formatPlayoffStage, formatTipoff, formatVenueZone } from "@/utils/games";
import { gamesLabels, type GamesLocale } from "./labels";

type CardProps = { game: Game; teams: ReadonlyMap<TeamId, Team>; locale: GamesLocale };

function participants(game: Game, teams: CardProps["teams"]) {
  if (game.phase === "all-star") {
    return [
      { id: game.awayParticipantId, name: game.awayParticipantLabel },
      { id: game.homeParticipantId, name: game.homeParticipantLabel },
    ].map(({ id, name }) => ({
      id, name, winner: game.winnerParticipantId === id,
      logo: <BrandLogo brand={id === "apl-all-stars" ? "apl" : "acl"} variant="compact" size="sm" alt=""
        className="w-12 shrink-0 rounded-sm bg-neutral-white p-0.5" />,
    }));
  }

  return [game.awayTeamId, game.homeTeamId].map((id) => {
    const team = teams.get(id);
    if (!team) throw new Error(`Missing team for ${game.gameId}`);
    return {
      id, name: team.name, winner: game.winnerTeamId === id, href: `/teams/${id}`,
      logo: <Image {...team.logos.minimal} alt="" unoptimized className="size-9 shrink-0 object-contain tablet-portrait:size-10" />,
    };
  });
}

export function GameCard({ game, teams, locale }: CardProps) {
  const labels = gamesLabels[locale];
  const sides = participants(game, teams);
  const theme = game.category === "APL" ? gameCategoryThemes.apl : game.category === "ACL" ? gameCategoryThemes.acl
    : game.category === "INT" ? gameCategoryThemes.interleague : "apba";
  const final = game.status === "final";
  const overtime = final && game.overtimePeriods > 0
    ? ` / ${game.overtimePeriods === 1 ? "" : game.overtimePeriods}OT` : "";
  const indicator = gameStatusIndicators[final ? "completed" : "scheduled"];

  return (
    <article
      aria-label={`${labels.away} ${sides[0].name}, ${labels.home} ${sides[1].name}`}
      className="flex h-full min-w-0 flex-col rounded-card border border-border bg-card text-card-foreground shadow-xs"
    >
      <header className="flex flex-wrap items-center gap-2 px-4 pt-3 text-caption font-semibold tablet-portrait:px-5">
        <span data-theme={theme}
          className={`rounded-sm bg-primary px-2 py-1 font-bold tracking-label ${theme === "apba" ? "text-apba-gold" : "text-primary-foreground"}`}
        >
          {game.phase === "playoffs" ? formatPlayoffStage(game.playoffStageLabel) : game.phase === "all-star" ? labels.phases["all-star"]
            : game.category === "INT" ? <abbr title={labels.interleague} className="no-underline">INT</abbr> : game.category}
        </span>
        {game.phase === "regular-season" && <span className="text-muted-foreground">{labels.round} {game.round}</span>}
        {game.phase === "playoffs" && game.bestOf > 1 && (
          <span className="text-muted-foreground">{labels.game} {game.seriesGameNumber}</span>
        )}
        <span className="ml-auto flex items-center gap-1.5">
          <span aria-hidden className={`size-1.5 rounded-full ${statusIndicatorClasses[indicator]}`} />
          {final ? labels.final + overtime : labels.scheduled}
        </span>
      </header>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 tablet-portrait:px-5">
        {sides.map((side, index) => {
          const style = `flex min-h-10 min-w-0 items-center gap-2 rounded-sm text-body-sm leading-ui wrap-anywhere tablet-landscape:gap-3 tablet-landscape:text-body-md ${side.winner ? "font-bold" : final ? "font-normal" : "font-semibold"}`;
          return (
            <div key={side.id} className="contents">
              {"href" in side ? (
                <Link href={side.href} lang="en" className={`${style} hover:underline focus-visible:outline-2 focus-visible:outline-offset-2`}>
                  {side.logo}{side.name}
                </Link>
              ) : <span lang="en" className={style}>{side.logo}{side.name}</span>}
              {final && (
                <span className={`game-score text-right text-heading-3 ${side.winner ? "font-extrabold" : "font-medium text-muted-foreground"}`}>
                  {index === 0 ? game.awayScore : game.homeScore}
                </span>
              )}
            </div>
          );
        })}
        {!final && (
          <div className="col-start-2 row-span-2 row-start-1 text-center">
            <p className="text-caption font-medium text-muted-foreground">{labels.tipoff}</p>
            <time dateTime={game.tipoffAtUtc} className="game-score text-heading-2 font-bold">
              {formatTipoff(game.tipoffAtUtc, locale, game.venueTimeZone)}
            </time>
            <p className="text-caption text-muted-foreground">{formatVenueZone(game.tipoffAtUtc, locale, game.venueTimeZone)}</p>
          </div>
        )}
      </div>
      <footer className="flex items-center gap-2 border-t border-border px-4 py-2.5 text-caption text-pretty text-muted-foreground tablet-landscape:px-5">
        <MapPin aria-hidden className="size-4 shrink-0" />
        <span><span className="sr-only">{labels.venue} </span>{game.venue}</span>
      </footer>
    </article>
  );
}
