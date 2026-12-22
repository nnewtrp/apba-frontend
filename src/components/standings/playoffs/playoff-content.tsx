import { CalendarDays, Info } from "lucide-react";
import { getPlayoffBracket } from "@/services/playoff-bracket-service";
import { findSeason, getCurrentSeason, getSeasonOptions } from "@/services/season-service";
import type { Season } from "@/types/regular-season";
import { formatCalendarDate } from "@/utils/games";
import { standingsLabels } from "../labels";
import { StandingsFilters } from "../standings-filters";
import { PlayoffBracket } from "./playoff-bracket";

function PlayoffStatusNotice({ season }: { season: Season }) {
  const day = { day: "numeric", month: "long" } as const;
  return (
    <aside className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 text-body-sm tablet-portrait:px-5">
      <div className="flex items-start gap-3">
        <Info aria-hidden className="size-5 shrink-0 text-primary" />
        <div>
          <p className="font-bold">Playoff bracket not yet confirmed</p>
          <p className="text-muted-foreground">Matchups will be determined by the final regular-season standings.</p>
        </div>
      </div>
      <p className="flex items-center gap-2 font-semibold text-primary">
        <CalendarDays aria-hidden className="size-4 shrink-0" />
        <span>
          <time dateTime={season.playoffStartDate}>{formatCalendarDate(season.playoffStartDate, "en", day)}</time>
          {" – "}
          <time dateTime={season.playoffEndDate}>{formatCalendarDate(season.playoffEndDate, "en", { ...day, year: "numeric" })}</time>
        </span>
      </p>
    </aside>
  );
}

export async function PlayoffContent({ searchParams }: Pick<PageProps<"/standings/playoffs">, "searchParams">) {
  const [query, options] = await Promise.all([searchParams, getSeasonOptions()]);
  const season = findSeason(query.season) ?? await getCurrentSeason();
  const bracket = await getPlayoffBracket(season.seasonId);
  const planning = season.playoffStatus === "planning";
  return (
    <div className="space-y-5 tablet-portrait:space-y-6">
      <StandingsFilters
        selected={{ season: season.seasonId }}
        options={options}
        status={planning ? "Playoffs not started" : "Playoffs completed"}
        labels={{ ...standingsLabels.en, loading: "Loading bracket…" }}
      />
      {planning && <PlayoffStatusNotice season={season} />}
      <PlayoffBracket key={season.seasonId} bracket={bracket} />
    </div>
  );
}
