import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { findSeason, getCurrentSeason, getSeasonOptions } from "@/services/season-service";
import { getLeagueStandings, getStandings } from "@/services/standings-service";
import { getTeams } from "@/services/team-service";
import type { StandingsView } from "@/types/regular-season";
import { standingsLabels, statistics, views } from "./labels";
import { QualificationLegend } from "./qualification";
import { StandingsFilters } from "./standings-filters";
import { StandingsTable } from "./standings-table";

async function getTables(view: StandingsView, seasonId: string) {
  if (view === "APBA") return [{ code: view, rows: await getLeagueStandings(seasonId) }];
  const tables = await getStandings(seasonId);
  const codes = view === "ALL" ? (["APL", "ACL"] as const) : [view];
  return codes.map((code) => ({ code, rows: tables[code] }));
}

type ContentProps = Pick<PageProps<"/standings">, "searchParams"> & { locale?: keyof typeof standingsLabels };

export async function StandingsContent({ searchParams, locale = "en" }: ContentProps) {
  const [query, options, teams] = await Promise.all([searchParams, getSeasonOptions(), getTeams()]);
  const season = findSeason(query.season) ?? await getCurrentSeason();
  const view = views.find((value) => value === query.view) ?? "ALL";
  const tables = await getTables(view, season.seasonId);
  const qualificationFinal = tables.every(({ rows }) => rows.every((row) => row.qualification.isFinal));
  const teamById = new Map(teams.map((team) => [team.slug, team]));
  const labels = standingsLabels[locale];
  const updated = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "th-TH", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    timeZone: APBA_MOCK_CLOCK.timeZone, timeZoneName: "shortOffset",
  }).format(new Date(season.standingsUpdatedAt));

  return (
    <div lang={locale} className="space-y-5 tablet-portrait:space-y-6">
      <StandingsFilters
        selected={{ view, season: season.seasonId }}
        options={options}
        status={labels.status[season.regularSeasonStatus]}
        labels={{ season: labels.season, views: labels.views, view: labels.view, loading: labels.loading }}
      />
      <div id="standings-panel" role="tabpanel" aria-labelledby={`tab-${view}`} className="space-y-6">
        {tables.every(({ rows }) => rows.length === 0) ? (
          <p role="status" className="rounded-card border border-border bg-surface px-4 py-12 text-center font-semibold">
            {labels.empty}
          </p>
        ) : (
          <>
            {tables.map(({ code, rows }) => (
              <StandingsTable key={code} code={code} rows={rows} teams={teamById} labels={labels} />
            ))}
            <QualificationLegend view={view} final={qualificationFinal} labels={labels} />
          </>
        )}
      </div>
      <section className="space-y-3 border-t border-border pt-4">
        <h2 className="text-heading-5 font-bold">{labels.glossary}</h2>
        <dl className="flex flex-wrap gap-x-5 gap-y-1.5 text-caption text-muted-foreground tablet-portrait:text-body-sm">
          {statistics.map((stat) => (
            <div key={stat} className="flex gap-1.5">
              <dt className="font-bold text-foreground">{stat}</dt>
              <dd>{labels.columns[stat]}</dd>
            </div>
          ))}
        </dl>
        <p className="text-caption text-muted-foreground">
          {labels.updated} <time dateTime={season.standingsUpdatedAt}>{updated}</time>
        </p>
      </section>
    </div>
  );
}
