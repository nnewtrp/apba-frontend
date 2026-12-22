import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import { formatCalendarDate, gamesHref } from "@/utils/games";
import type { OverviewLocale } from "./labels";

export interface TeamGamesProps {
  slug: TeamId;
  seasonId: SeasonId;
  locale: OverviewLocale;
}

export function teamScheduleHref(teamId: TeamId, seasonId: SeasonId, date = APBA_MOCK_CLOCK.currentDate) {
  return gamesHref({ teamId, seasonId, date, competition: "ALL" });
}

export function formatGameDate(date: string, locale: OverviewLocale) {
  return formatCalendarDate(date, locale, { day: "numeric", month: "short" });
}
