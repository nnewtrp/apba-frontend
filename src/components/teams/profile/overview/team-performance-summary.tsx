import type { Conference } from "@/constants/theme";
import type { TeamPerformance } from "@/types/team-overview";
import { overviewCard } from "./overview-section";

export function TeamPerformanceSummary({ conference, performance }: {
  conference: Conference;
  performance: TeamPerformance | null;
}) {
  const completed = performance ? performance.wins + performance.losses : 0;
  const percentage = performance && completed > 0
    ? (performance.wins / completed * 100).toFixed(1) + "%"
    : "—";
  const stats = [
    { label: "Wins", value: performance?.wins ?? "—" },
    { label: "Losses", value: performance?.losses ?? "—" },
    { label: "Percentage", value: percentage },
    { label: `${conference.toUpperCase()} Rank`, value: performance?.conferenceRank ?? "—" },
  ];

  return (
    <section aria-labelledby="season-performance">
      <h2 id="season-performance" className="mb-3 font-bold uppercase">Season Performance</h2>
      <dl className="grid grid-cols-2 gap-3 tablet-portrait:grid-cols-4 tablet-portrait:gap-5">
        {stats.map(({ label, value }) => (
          <div key={label} className={`${overviewCard} relative flex flex-col overflow-hidden px-3 py-4 text-center tablet-portrait:py-5`}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-team-primary" />
            <dt className="text-body-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="font-heading text-display-lg font-extrabold tabular-nums text-(--overview-primary)">
              {value === "—" ? <><span aria-hidden="true">—</span><span className="sr-only">Unavailable</span></> : value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
