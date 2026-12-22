import "server-only";
import { isGame, readMetadata, readRows } from "@/schemas/regular-season";
import { parseGameFilters, SeasonQueryError } from "@/schemas/season-filters";
import { hasPublishedPlayoffs, resolveSeason } from "@/services/season-service";
import type { GameFilters, SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import legacy from "../../mocks/data/legacy-game-id-map.json";
import playoffs from "../../mocks/data/playoffs.json";
import snapshot from "../../mocks/data/games.json";

export const gameMetadata = readMetadata(snapshot);
readMetadata(playoffs);
const aliases = new Map(Object.entries(legacy.gameIdAliases));
const publishedSeries = playoffs.series.filter((series) =>
  playoffs.publishToPublicSchedule && !series.planningOnly && series.status === "completed" && hasPublishedPlayoffs(resolveSeason(series.seasonId)),
);
const seriesById = new Map(publishedSeries.map((series) => [series.seriesId, series]));
const games = readRows("games", snapshot.games, isGame).filter((game) => {
  if (game.phase !== "playoffs") return true;
  const series = seriesById.get(game.seriesId);
  return series?.seasonId === game.seasonId && series.stage === game.playoffStage
    && series.label === game.playoffStageLabel && series.gameIds?.includes(game.gameId);
});
const gamesById = new Map(games.map((game) => [game.gameId, game]));
const chronological = [...games].sort((a, b) =>
  Date.parse(a.tipoffAtUtc) - Date.parse(b.tipoffAtUtc) || a.gameId.localeCompare(b.gameId),
);

export async function getPlayoffSeries(seasonId?: SeasonId) {
  const season = resolveSeason(seasonId);
  return publishedSeries.filter((series) => series.seasonId === season.seasonId);
}

// Planning records describe bracket slots only. Keep them out of published series and game lookups.
export async function getBracketSeries(seasonId: SeasonId) {
  const season = resolveSeason(seasonId);
  if (season.playoffStatus !== "planning") return getPlayoffSeries(season.seasonId);
  return playoffs.series.filter((series) =>
    series.seasonId === season.seasonId && series.planningOnly && series.status === "planning",
  );
}

export async function getGameById(gameId: string) {
  const game = gamesById.get(aliases.get(gameId) ?? gameId);
  if (!game) throw new SeasonQueryError("Unknown gameId", 404);
  return game;
}

export async function getGames(filters: GameFilters = {}) {
  const { seasonId, teamId, category, phase, status, round, date, from, to } = parseGameFilters(filters);
  const season = resolveSeason(seasonId);
  if (round !== undefined && round > season.roundsScheduled) throw new SeasonQueryError("Round outside season");

  return chronological.filter((game) =>
    game.seasonId === season.seasonId
    && (!teamId || game.homeTeamId === teamId || game.awayTeamId === teamId)
    && (!phase || game.phase === phase)
    && (!category || game.category === category)
    && (!status || game.status === status)
    && (!round || game.round === round)
    && (!date || game.localDate === date)
    && (!from || game.localDate >= from)
    && (!to || game.localDate <= to),
  );
}

export async function getCompletedGames(filters: Omit<GameFilters, "status"> = {}) {
  return (await getGames(filters)).filter((game) => game.status === "final");
}

export async function getUpcomingGames(filters: Omit<GameFilters, "status"> = {}) {
  return (await getGames(filters)).filter((game) => game.status === "scheduled");
}

export async function getTeamGames(teamId: TeamId, seasonId?: SeasonId) {
  return (await getGames({ teamId, seasonId }))
    .filter((game) => game.phase === "regular-season" && game.countsTowardStandings);
}

export async function getLatestTeamGame(teamId: TeamId, seasonId?: SeasonId) {
  return (await getTeamGames(teamId, seasonId)).findLast((game) => game.status === "final") ?? null;
}

export async function getNextTeamGame(teamId: TeamId, seasonId?: SeasonId) {
  return (await getTeamGames(teamId, seasonId)).find((game) => game.status === "scheduled") ?? null;
}
