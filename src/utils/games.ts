import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { GameCategory, GamePhase, Season } from "@/types/regular-season";
import type { TeamId } from "@/types/team";

export type GamesSeason = Pick<Season, "seasonId" | "label" | "startDate" | "endDate" | "allStarDate" | "regularSeasonEndDate" | "playoffCompletedDate">;

export interface GamesSelection {
  seasonId: string;
  teamId?: TeamId;
  phase?: GamePhase;
  competition: "ALL" | GameCategory;
  date: string;
}

export function gamesHref({ seasonId, teamId, competition, date, phase }: GamesSelection) {
  const params = new URLSearchParams({ season: seasonId, date, competition });
  if (phase) params.set("phase", phase);
  if (teamId) params.set("team", teamId);
  return `/games?${params}`;
}

export function defaultGamesDate(season: GamesSeason, currentSeasonId: string, phase?: GamePhase) {
  if (phase === "all-star") return season.allStarDate;
  if (season.seasonId === currentSeasonId) return APBA_MOCK_CLOCK.currentDate;
  return phase === "regular-season" ? season.regularSeasonEndDate : season.playoffCompletedDate ?? season.regularSeasonEndDate;
}

// Treat YYYY-MM-DD values as calendar days. UTC arithmetic avoids browser time zone offsets.
export function shiftDate(date: string, days: number) {
  const value = new Date(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function boundDate(date: string, { startDate, endDate }: GamesSeason) {
  return date < startDate ? startDate : date > endDate ? endDate : date;
}

export function getDateStrip(date: string, season: GamesSeason) {
  const start = boundDate(shiftDate(date, -3), { ...season, endDate: shiftDate(season.endDate, -6) });
  return Array.from({ length: 7 }, (_, i) => shiftDate(start, i));
}

export function formatCalendarDate(date: string, locale: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    ...options, timeZone: "UTC", calendar: "gregory",
  }).format(new Date(date));
}

export function formatTipoff(instant: string, locale: string, timeZone: string = APBA_MOCK_CLOCK.timeZone) {
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone })
    .format(new Date(instant));
}

export function formatVenueZone(instant: string, locale: string, timeZone: string) {
  return new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "shortOffset" })
    .formatToParts(new Date(instant)).find((part) => part.type === "timeZoneName")?.value;
}

export function formatPlayoffStage(label: string) {
  return label.replace(/ Final$/, " Finals");
}
