import Image from "next/image";
import Link from "next/link";
import { gamesLabels } from "@/components/games/labels";
import { gameResultIndicators, statusIndicatorClasses } from "@/constants/theme";
import type { TeamRecentResult } from "@/types/team-overview";
import { scheduleHref } from "../schedule/schedule-filters";
import { overviewLabels } from "./labels";
import { OverviewSection } from "./overview-section";
import { formatGameDate, type TeamGamesProps } from "./team-games";

export function TeamRecentResults({ slug, seasonId, results, locale }: TeamGamesProps & { results: readonly TeamRecentResult[] }) {
  const labels = overviewLabels[locale];
  const games = gamesLabels[locale];
  const href = scheduleHref(slug, { season: seasonId, status: "all", venue: "all" });
  return (
    <OverviewSection id="recent-results" lang={locale} title={labels.recentResults} action={{ href, label: labels.fullSchedule }}>
      {results.length > 0 ? (
        <table aria-labelledby="recent-results" className="w-full text-left text-body-sm tabular-nums">
          <thead className="text-caption text-muted-foreground">
            <tr className="[&>th]:pb-2 [&>th]:font-medium">
              <th scope="col" className="max-sm:hidden">{labels.date}</th>
              <th scope="col">{labels.opponent}</th>
              <th scope="col" className="text-center max-sm:hidden">{labels.homeAway}</th>
              <th scope="col" className="px-2 text-center">{labels.result}</th>
              <th scope="col" className="text-right">{labels.score}</th>
            </tr>
          </thead>
          <tbody>
            {results.map(({ game, opponent, designation, teamScore, opponentScore, result }) => {
              const date = <time dateTime={game.tipoffAtUtc}>{formatGameDate(game.localDate, locale)}</time>;
              const overtime = game.overtimePeriods;
              const badge = statusIndicatorClasses[gameResultIndicators[result]];
              const foreground = result === "win" ? "text-neutral-midnight-navy" : "text-neutral-white";
              return (
                <tr key={game.gameId} className="border-t border-border [&>td]:py-2">
                  <td className="pr-2 whitespace-nowrap max-sm:hidden">{date}</td>
                  <td>
                    <Link
                      href={`/teams/${opponent.slug}`} lang="en"
                      className="flex min-h-9 items-center gap-2 rounded-sm font-semibold leading-ui wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <Image {...opponent.logos.minimal} alt="" unoptimized className="size-7 shrink-0 rounded-sm bg-neutral-white object-contain sm:size-9" />
                      {opponent.name}
                    </Link>
                    <div className="pl-9 text-caption text-muted-foreground sm:hidden">{date} · {games[designation]}</div>
                  </td>
                  <td className="text-center max-sm:hidden">
                    <abbr title={games[designation]} className="no-underline">{labels[designation]}</abbr>
                  </td>
                  <td className="px-2 text-center">
                    <span className={`inline-block min-w-6 rounded-sm px-1 py-0.5 text-caption font-bold ${badge} ${foreground}`}>
                      {labels[result]}
                    </span>
                  </td>
                  <td className="text-right font-heading text-heading-5 font-bold whitespace-nowrap">
                    {teamScore.toLocaleString(locale)}–{opponentScore.toLocaleString(locale)}
                    {overtime > 0 && (
                      <span className="block font-body text-caption font-medium text-muted-foreground sm:ml-1 sm:inline">
                        {overtime > 1 ? overtime : ""}OT
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : <p className="text-body-sm text-muted-foreground">{labels.noResults}</p>}
    </OverviewSection>
  );
}
