import type { SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import { formatCalendarDate } from "@/utils/games";
import type { OverviewLocale } from "./labels";

export interface TeamGamesProps {
  slug: TeamId;
  seasonId: SeasonId;
  locale: OverviewLocale;
}

export function formatGameDate(date: string, locale: OverviewLocale) {
  return formatCalendarDate(date, locale, { day: "numeric", month: "short" });
}
