import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { GameCategory, Season } from "@/types/regular-season";
import type { TeamId } from "@/types/team";

export type GamesSeason = Pick<Season, "seasonId" | "label" | "startDate" | "endDate">;

export interface GamesSelection {
  seasonId: string;
  teamId?: TeamId;
  competition: "ALL" | GameCategory;
  date: string;
}

export function gamesHref({ seasonId, teamId, competition, date }: GamesSelection) {
  const params = new URLSearchParams({ season: seasonId, date, competition });
  if (teamId) params.set("team", teamId);
  return `/games?${params}`;
}

export function defaultGamesDate(season: GamesSeason, currentSeasonId: string) {
  return season.seasonId === currentSeasonId ? APBA_MOCK_CLOCK.currentDate : season.endDate;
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

export function createGameCalendar(timeZone: string = APBA_MOCK_CLOCK.timeZone) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  });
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
