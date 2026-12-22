import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { IconButton } from "@/components/foundations/icon-button";
import type { BracketSeries } from "@/types/playoffs";
import { formatCalendarDate } from "@/utils/games";

export function PlayoffSeriesDetails({ series, onClose }: { series: BracketSeries; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="series-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-xl max-w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-card bg-surface text-foreground shadow-xl backdrop:bg-neutral-midnight-navy/50"
    >
      <header className="sticky top-0 flex items-center justify-between bg-apba-navy px-4 py-3 text-neutral-white">
        <div>
          <h2 id="series-title" className="font-promo uppercase">{series.label}</h2>
          <p className="text-caption font-semibold">Best of {series.bestOf} · Final series result</p>
        </div>
        <IconButton
          size="sm" variant="ghost" aria-label="Close series details"
          className="text-neutral-white hover:bg-neutral-white/15 focus-visible:outline-neutral-white"
          onClick={() => dialog.current?.close()}
        ><X /></IconButton>
      </header>
      <div className="px-4 py-2 tablet-portrait:px-6">
        {series.participants.map(({ team, wins, winner }) => team && (
          <Link
            key={team.slug} href={`/teams/${team.slug}`}
            className={`flex items-center gap-2 py-2 text-body-sm hover:underline focus-visible:outline-2 tablet-portrait:gap-4 tablet-portrait:text-body-md ${winner ? "font-bold" : "text-muted-foreground"}`}
          >
            <span className="text-caption font-medium uppercase">{team.conference} {team.seed}</span>
            <Image {...team.logos.minimal} alt="" unoptimized className="size-8 shrink-0 object-contain" />
            {team.name}
            {winner && <span className="sr-only">Winner</span>}
            <span className="game-score ml-auto text-heading-3 font-bold">{wins}</span>
          </Link>
        ))}
        <ol className="text-body-sm">
          {series.games.map((game) => (
            <li key={game.gameId} className="border-t border-border py-3">
              <div className="mb-2 flex items-center justify-between gap-2 text-caption font-semibold text-muted-foreground">
                <span>Game {game.seriesGameNumber}{game.overtimePeriods > 0 && ` · ${game.overtimePeriods > 1 ? game.overtimePeriods : ""}OT`}</span>
                <time dateTime={game.localDate}>{formatCalendarDate(game.localDate, "en", { day: "numeric", month: "long", year: "numeric" })}</time>
              </div>
              {(["away", "home"] as const).map((side) => (
                <p key={side} className="flex items-baseline gap-3">
                  <span className="w-10 shrink-0 text-caption text-muted-foreground capitalize">{side}</span>
                  <span className="font-medium">{game[side]}</span>
                  <strong className="ml-auto tabular-nums">{game[`${side}Score`]}</strong>
                </p>
              ))}
              <p className="mt-1 text-caption text-muted-foreground">{game.venue}{game.location && ` · ${game.location}`}</p>
            </li>
          ))}
        </ol>
      </div>
    </dialog>
  );
}
