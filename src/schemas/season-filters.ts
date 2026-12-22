import { isCategory, isConference, isDate, isGamePhase } from "@/schemas/regular-season";
import type { GameFilters } from "@/types/regular-season";
import { isTeamId } from "@/utils/team-colors";
import teams from "../../mocks/teams.json";

export class SeasonQueryError extends Error {
  constructor(message: string, readonly status: 400 | 404 = 400) {
    super(message);
  }
}

const teamIds = new Set(teams.map(({ slug }) => slug));

export function parseTeamId(value: string) {
  if (!isTeamId(value) || !teamIds.has(value)) throw new SeasonQueryError("Unknown teamId", 404);
  return value;
}

export function parseConference(value: string) {
  if (!isConference(value)) throw new SeasonQueryError("Expected conference APL or ACL");
  return value;
}

export function parseGameFilters(input: GameFilters | Partial<Record<keyof GameFilters, string>>): GameFilters {
  const { seasonId, teamId, status, category, phase, date, from, to } = input;
  if (phase !== undefined && !isGamePhase(phase)) throw new SeasonQueryError("Invalid phase");
  if (category !== undefined && !isCategory(category)) throw new SeasonQueryError("Invalid category");
  if (status !== undefined && status !== "scheduled" && status !== "final") throw new SeasonQueryError("Invalid status");
  if ((date !== undefined && !isDate(date)) || (from !== undefined && !isDate(from)) || (to !== undefined && !isDate(to))) {
    throw new SeasonQueryError("Expected a valid YYYY-MM-DD date");
  }
  if (date && (from || to)) throw new SeasonQueryError("Use date or a date range");
  if (from && to && from > to) throw new SeasonQueryError("Expected from on or before to");

  const round = input.round === undefined ? undefined : Number(input.round);
  if (round !== undefined && (!Number.isSafeInteger(round) || round < 1 || String(round) !== String(input.round))) {
    throw new SeasonQueryError("Invalid round");
  }
  return { seasonId, teamId: teamId === undefined ? undefined : parseTeamId(teamId), status, category, phase, round, date, from, to };
}
