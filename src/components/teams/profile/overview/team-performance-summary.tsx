import { standingsLabels } from "@/components/standings/labels";
import { PositionMarker } from "@/components/standings/qualification";
import type { Conference } from "@/constants/theme";
import type { TeamStanding } from "@/types/regular-season";
import { formatWinPercentage } from "@/utils/standings";
import { overviewLabels, type OverviewLocale } from "./labels";
import { overviewCard } from "./overview-section";

function formatRank(rank: number, locale: OverviewLocale) {
  const number = rank.toLocaleString(locale);
  if (locale === "th") return number;
  const ordinal = new Intl.PluralRules(locale, { type: "ordinal" }).select(rank);
  const suffix = { one: "st", two: "nd", few: "rd", other: "th", many: "th", zero: "th" };
  return number + suffix[ordinal];
}

export function TeamPerformanceSummary({ conference, standing, locale }: {
  conference: Conference;
  standing: TeamStanding | null;
  locale: OverviewLocale;
}) {
  const labels = overviewLabels[locale];
  const { columns, positions } = standingsLabels[locale];
  const position = standing?.qualification.zone;
  const status = standing?.qualification.isFinal ? "completed" : "in-progress";
  const stats = [
    { label: columns.W, value: standing?.wins.toLocaleString(locale) },
    { label: columns.L, value: standing?.losses.toLocaleString(locale) },
    { label: columns.PCT, value: formatWinPercentage(standing?.winPercentage ?? null) },
    {
      label: labels.rank.replace("{conference}", conference.toUpperCase()),
      value: standing && formatRank(standing.conferenceRank, locale),
      position,
    },
  ];

  return (
    <section aria-labelledby="season-performance" lang={locale}>
      <h2 id="season-performance" className="mb-3 font-bold uppercase">{labels.performance}</h2>
      <dl className="grid grid-cols-2 gap-3 tablet-portrait:gap-5 tablet-landscape:grid-cols-4">
        {stats.map(({ label, value, position }) => (
          <div key={label} className={`${overviewCard} relative flex flex-col overflow-hidden px-3 py-4 text-center tablet-portrait:py-5`}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-team-primary" />
            <dt className="text-body-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="relative mt-auto font-heading text-display-lg font-extrabold tabular-nums text-[color:light-dark(var(--overview-primary),color-mix(in_srgb,var(--team-primary)_50%,var(--foreground)))]">
              {value && value !== "—" ? value : <><span aria-hidden="true">—</span><span className="sr-only">{labels.unavailable}</span></>}
              {position && (
                <span className="absolute top-1/2 left-0 h-6 -translate-y-1/2" title={positions[status][position]}>
                  <PositionMarker conference={conference} position={position} />
                  <span className="sr-only"> {positions[status][position]}</span>
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
