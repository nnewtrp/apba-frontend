import "server-only";
import { isSeason, readMetadata, readRows } from "@/schemas/regular-season";
import { SeasonQueryError } from "@/schemas/season-filters";
import type { SeasonId } from "@/types/regular-season";
import snapshot from "../../mocks/data/seasons.json";

export const seasonMetadata = { ...readMetadata(snapshot), currentSeasonId: snapshot.currentSeasonId };
const seasons = readRows("seasons", snapshot.seasons, isSeason);

export function resolveSeason(seasonId: SeasonId = seasonMetadata.currentSeasonId) {
  const season = seasons.find((item) => item.seasonId === seasonId);
  if (!season) throw new SeasonQueryError("Unknown seasonId", 404);
  return season;
}

export async function getSeasons() {
  return seasons;
}

export async function getSeasonById(seasonId: SeasonId) {
  return resolveSeason(seasonId);
}

export async function getCurrentSeason() {
  return resolveSeason();
}

export async function getSeasonOptions() {
  return [...seasons].sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map(({ seasonId, label }) => ({ value: seasonId, label }));
}
