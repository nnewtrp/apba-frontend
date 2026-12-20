import type { Conference } from "@/constants/theme";
import type { PlayoffPosition, Season, StandingsView } from "@/types/regular-season";
import type { StandingsLabels } from "./labels";

export function PositionMarker({ conference, position }: { conference: Conference; position: PlayoffPosition }) {
  if (position === "outside") return null;
  const color = position === "semifinal"
    ? "bg-accent"
    : "bg-[color-mix(in_srgb,var(--accent)_48%,var(--accent-soft))]";
  return (
    <span
      aria-hidden="true" data-theme={conference} data-position={position}
      className={`block h-full w-1.5 rounded-sm ${color}`}
    />
  );
}

type LegendProps = {
  view: StandingsView;
  status: Season["status"];
  labels: StandingsLabels;
};

export function QualificationLegend({ view, status, labels }: LegendProps) {
  const conferences = (["apl", "acl"] as const).filter((code) =>
    view === "ALL" || view === "APBA" || view === code.toUpperCase(),
  );
  return (
    <section aria-label={labels.qualification} className="flex flex-wrap gap-x-8 gap-y-2 text-body-sm">
      {(["semifinal", "wildcard"] as const).map((position) => (
        <div key={position} className="flex items-center gap-2">
          {conferences.map((conference) => (
            <span className="flex h-4 items-center gap-1 text-caption font-semibold" key={conference}>
              <PositionMarker conference={conference} position={position} />
              {conference.toUpperCase()}
            </span>
          ))}
          {labels.positions[status][position]}
        </div>
      ))}
    </section>
  );
}
