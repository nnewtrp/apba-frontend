import "server-only";
import { isSeason, readMetadata, readRows } from "@/schemas/regular-season";
import { SeasonQueryError } from "@/schemas/season-filters";
import type { Season, SeasonId } from "@/types/regular-season";
import config from "../../mocks/data/mock-config.json";
import snapshot from "../../mocks/data/seasons.json";

export const seasonMetadata = { ...readMetadata(snapshot), currentSeasonId: config.currentSeasonId };
const seasons = readRows("seasons", snapshot.seasons, isSeason);

const aliases = new Map(Object.entries(config.seasonIdAliases));

export function findSeason(value: unknown) {
  if (typeof value !== "string") return;
  const id = aliases.get(value) ?? value;
  return seasons.find((item) => item.seasonId === id);
}

export function hasPublishedPlayoffs(season: Season) {
  return config.publishPlayoffs && season.playoffStatus === "completed"
    && config.publishedPlayoffSeasonIds.includes(season.seasonId)
    && !config.planningOnlyPlayoffSeasonIds.includes(season.seasonId);
}

export function resolveSeason(seasonId: SeasonId = seasonMetadata.currentSeasonId) {
  const season = findSeason(seasonId);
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
