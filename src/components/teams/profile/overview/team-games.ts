import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import { createGameCalendar, formatCalendarDate, gamesHref } from "@/utils/games";
import type { OverviewLocale } from "./labels";

export interface TeamGamesProps {
  slug: TeamId;
  seasonId: SeasonId;
  locale: OverviewLocale;
}

const calendar = createGameCalendar();

export function teamScheduleHref(teamId: TeamId, seasonId: SeasonId, tipoff?: string) {
  const date = tipoff ? calendar.format(new Date(tipoff)) : APBA_MOCK_CLOCK.currentDate;
  return gamesHref({ teamId, seasonId, date, competition: "ALL" });
}

export function formatGameDate(tipoff: string, locale: OverviewLocale) {
  return formatCalendarDate(calendar.format(new Date(tipoff)), locale, { day: "numeric", month: "short" });
}
