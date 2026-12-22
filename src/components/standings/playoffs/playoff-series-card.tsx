import Image from "next/image";
import { Shield } from "lucide-react";
import type { BracketSeries, SeriesParticipant } from "@/types/playoffs";
import styles from "./playoff-bracket.module.css";

function Participant({ side }: { side: SeriesParticipant }) {
  const { team, wins, winner } = side;
  return (
    <span
      data-winner={winner || undefined}
      className={`${styles.participant} ${winner
        ? "border-accent bg-accent-soft text-primary"
        : "border-transparent text-muted-foreground"}`}
    >
      {team ? (
        <>
          <span className="text-center text-caption font-semibold tabular-nums">{team.seed}</span>
          <Image {...team.logos.minimal} unoptimized alt="" className="w-full object-contain" />
          <span className="min-w-0">
            <span className="block text-caption leading-tight text-muted-foreground">{team.city}</span>
            <span className={`${styles.nickname} block font-heading leading-none font-bold`}>{team.nickname}</span>
          </span>
        </>
      ) : (
        <>
          <Shield aria-hidden className="size-5 justify-self-center fill-muted text-neutral-slate/60" />
          <span className="font-heading text-[0.9375rem] leading-none font-semibold">{side.placeholder}</span>
        </>
      )}
      <span className="game-score text-center text-heading-4 font-bold">{wins ?? "–"}</span>
    </span>
  );
}

export type OpenSeries = (series: BracketSeries) => void;

export function PlayoffSeriesCard({ series, onOpen }: { series: BracketSeries; onOpen: OpenSeries }) {
  const rows = series.participants.map((side, index) => <Participant key={index} side={side} />);
  const frame = "block w-full overflow-hidden rounded-default border border-border text-left";
  if (!series.games.length) {
    return <div data-series={series.seriesId} className={`${frame} bg-surface-muted`}>{rows}</div>;
  }
  const summary = series.participants.map(({ team, wins }) => `seed ${team?.seed} ${team?.name} ${wins}`).join(", ");
  return (
    <button
      type="button"
      data-series={series.seriesId}
      aria-label={`${series.label}, ${summary}, series details`}
      aria-haspopup="dialog"
      onClick={(event) => { event.currentTarget.focus(); onOpen(series); }}
      className={`${frame} cursor-pointer bg-card shadow-xs transition-shadow hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
    >
      {rows}
    </button>
  );
}
