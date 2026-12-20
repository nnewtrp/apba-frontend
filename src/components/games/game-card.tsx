import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { gameCategoryThemes, gameStatusIndicators, statusIndicatorClasses } from "@/constants/theme";
import type { Game } from "@/types/regular-season";
import type { Team } from "@/types/team";
import { formatTipoff } from "@/utils/games";
import { gamesLabels, type GamesLocale } from "./labels";

type CardProps = { game: Game; away: Team; home: Team; locale: GamesLocale };

export function GameCard({ game, away, home, locale }: CardProps) {
  const labels = gamesLabels[locale];
  const category = game.category === "INT" ? "interleague" : game.category === "APL" ? "apl" : "acl";
  const final = game.status === "final";
  const overtime = final && game.overtimePeriods > 0
    ? ` / ${game.overtimePeriods === 1 ? "" : game.overtimePeriods}OT` : "";
  const indicator = gameStatusIndicators[final ? "completed" : "scheduled"];

  return (
    <article
      aria-label={`${labels.away} ${away.name}, ${labels.home} ${home.name}`}
      className="flex h-full min-w-0 flex-col rounded-card border border-border bg-card text-card-foreground shadow-xs"
    >
      <header className="flex items-center gap-2.5 px-4 pt-3 text-caption font-semibold tablet-portrait:px-5">
        <span
          data-theme={gameCategoryThemes[category]}
          className={`rounded-sm bg-primary px-2 py-1 font-bold tracking-label ${category === "interleague" ? "text-apba-gold" : "text-primary-foreground"}`}
        >
          {game.category === "INT" ? <abbr title={labels.interleague} className="no-underline">INT</abbr> : game.category}
        </span>
        <span className="text-muted-foreground">{labels.round} {game.round}</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span aria-hidden className={`size-1.5 rounded-full ${statusIndicatorClasses[indicator]}`} />
          {final ? labels.final + overtime : labels.scheduled}
        </span>
      </header>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 tablet-portrait:px-5">
        {([away, home] as const).map((team, index) => {
          const winner = game.winnerTeamId === team.slug;
          return (
            <div key={team.slug} className="contents">
              <Link
                href={`/teams/${team.slug}`} lang="en"
                className={`flex min-h-10 min-w-0 items-center gap-2 rounded-sm text-body-sm leading-ui hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 tablet-landscape:gap-3 tablet-landscape:text-body-md ${winner ? "font-bold" : final ? "font-normal" : "font-semibold"}`}
              >
                <Image {...team.logos.minimal} alt="" unoptimized className="size-9 shrink-0 object-contain tablet-portrait:size-10" />
                {team.name}
              </Link>
              {final && (
                <span className={`game-score text-right text-heading-3 ${winner ? "font-extrabold" : "font-medium text-muted-foreground"}`}>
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
              {formatTipoff(game.tipoffAtUtc, locale)}
            </time>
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
