import { basketballPositions } from "@/constants/basketball-positions";
import type { RosterPlayer } from "@/types/roster";
import { getCountryFlag } from "@/utils/country-flag";
import { PlayerPortrait } from "./player-portrait";

type PlayerCardProps = {
  player: RosterPlayer;
  variant: "compact" | "full";
  numberColor: string;
  watermark?: string;
  age?: number | null;
};

export function PlayerCard({ player, variant, numberColor, watermark, age }: PlayerCardProps) {
  const full = variant === "full";
  const primaryPosition = basketballPositions[player.primaryPosition];
  const positions = player.secondaryPosition
    ? `${primaryPosition} / ${basketballPositions[player.secondaryPosition]}`
    : primaryPosition;
  const flag = getCountryFlag(player.nationalityCode);

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-neutral-light-grey border-t-2 border-t-team-primary bg-neutral-white text-neutral-charcoal shadow-xs">
      <PlayerPortrait name={player.fullName} portrait={player.portrait} watermark={watermark} />
      <div className={`flex flex-1 flex-col gap-1.5 ${full ? "p-3" : "p-2.5"}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className={`font-promo leading-none tabular-nums ${full ? "text-4xl" : "text-3xl"}`} style={{ color: numberColor }}>
            <span className="sr-only">Jersey number </span>{player.jerseyNumber}
          </p>
          {player.captain && (
            <span className="rounded-default border border-neutral-light-grey px-1.5 py-0.5 text-caption font-semibold text-neutral-grey">
              Captain
            </span>
          )}
        </div>
        <h3 className={`wrap-anywhere font-bold ${full ? "text-heading-4" : "text-heading-5"}`}>{player.fullName}</h3>
        {full ? (
          <div className="space-y-1 text-body-sm text-neutral-grey">
            <p>{positions}</p>
            <p className="flex items-baseline gap-1.5">
              <span aria-hidden="true">{flag}</span>
              <span>{player.nationality}</span>
            </p>
          </div>
        ) : (
          <p className="flex flex-wrap items-baseline gap-x-2 text-body-sm text-neutral-grey">
            <abbr title={primaryPosition} className="no-underline">{player.primaryPosition}</abbr>
            <span aria-hidden="true">{flag}</span>
            <span className={flag ? "sr-only" : undefined}>{player.nationality}</span>
          </p>
        )}
        {full && (
          <dl className="mt-auto grid grid-cols-[repeat(auto-fit,minmax(min(100%,2.75rem),1fr))] gap-1.5 border-t border-neutral-light-grey pt-2 text-caption">
            <div><dt className="text-neutral-grey">Age</dt><dd className="font-semibold tabular-nums">{age ?? "—"}</dd></div>
            <div><dt className="text-neutral-grey">Height</dt><dd className="font-semibold tabular-nums">{player.heightCm} cm</dd></div>
            <div><dt className="text-neutral-grey">Weight</dt><dd className="font-semibold tabular-nums">{player.weightKg} kg</dd></div>
          </dl>
        )}
      </div>
    </article>
  );
}
