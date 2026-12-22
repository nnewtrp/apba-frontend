import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { gamesLabels } from "@/components/games/labels";
import { gameCategoryThemes } from "@/constants/theme";
import type { Team } from "@/types/team";
import type { OverviewGame } from "@/types/team-overview";
import { formatTipoff, formatVenueZone } from "@/utils/games";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";
import { scheduleHref } from "../schedule/schedule-filters";
import { overviewLabels } from "./labels";
import { OverviewSection } from "./overview-section";
import { formatGameDate, type TeamGamesProps } from "./team-games";

const categories = { APL: "apl", ACL: "acl", INT: "interleague" } as const;

function MatchupTeam({ team }: { team: Team }) {
  return (
    <Link
      href={`/teams/${team.slug}`} lang="en"
      className="min-w-0 rounded-sm text-center wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Image {...team.logos.minimal} alt="" unoptimized className="mx-auto mb-1 size-14 rounded-default bg-neutral-white object-contain tablet-portrait:size-18" />
      <span className="block text-caption text-muted-foreground sm:text-body-sm">{team.city}</span>{" "}
      <span
        className="block font-heading text-body-sm leading-heading font-extrabold uppercase min-[23rem]:text-heading-5"
        style={{ color: `light-dark(${getTeamTextColorOnWhite(team.colors.primary.hex)}, var(--card-foreground))` }}
      >
        {team.nickname}
      </span>
    </Link>
  );
}

export function TeamNextGame({ slug, seasonId, game, locale }: TeamGamesProps & { game: OverviewGame | null }) {
  const labels = overviewLabels[locale];
  const games = gamesLabels[locale];
  const href = scheduleHref(slug, { season: seasonId, status: "upcoming", venue: "all" });
  return (
    <OverviewSection id="next-game" lang={locale} title={labels.nextGame} action={{ href, label: labels.viewSchedule }}>
      {game ? (
        <>
          <div className="flex flex-wrap items-center gap-2 text-caption font-semibold">
            <span
              data-theme={gameCategoryThemes[categories[game.category]]}
              className={`rounded-sm bg-primary px-2 py-1 font-bold tracking-label ${game.category === "INT" ? "text-apba-gold" : "text-primary-foreground"}`}
            >
              {game.category === "INT" ? games.interleague : game.category}
            </span>
            <span className="text-muted-foreground">{games.round} {game.round.toLocaleString(locale)}</span>
            <span className="ml-auto rounded-sm bg-surface-muted px-2 py-1 uppercase">
              {game.homeTeamId === slug ? games.home : games.away}
            </span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1 py-4 sm:gap-3">
            <MatchupTeam team={game.away} />
            <time dateTime={game.tipoffAtUtc} className="grid self-center gap-1 text-center tabular-nums">
              <span className="text-body-sm font-bold uppercase">{formatGameDate(game.localDate, locale)}</span>
              <span className="game-score text-heading-2 font-bold">{formatTipoff(game.tipoffAtUtc, locale, game.venueTimeZone)}</span>
              <span className="text-caption text-muted-foreground">{formatVenueZone(game.tipoffAtUtc, locale, game.venueTimeZone)}</span>
            </time>
            <MatchupTeam team={game.home} />
          </div>
          <p className="flex items-center justify-center gap-1.5 border-t border-border pt-3 text-center text-body-sm text-muted-foreground">
            <MapPin aria-hidden className="size-4 shrink-0" />
            <span><span className="sr-only">{games.venue} </span>{game.venue}</span>
          </p>
        </>
      ) : <p className="text-body-sm text-muted-foreground">{labels.noUpcoming}</p>}
    </OverviewSection>
  );
}
