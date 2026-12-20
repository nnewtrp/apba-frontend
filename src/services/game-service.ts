import "server-only";
import { isGame, readMetadata, readRows } from "@/schemas/regular-season";
import { parseGameFilters, SeasonQueryError } from "@/schemas/season-filters";
import { resolveSeason } from "@/services/season-service";
import type { GameFilters, SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import snapshot from "../../mocks/data/games.json";

export const gameMetadata = readMetadata(snapshot);
const games = readRows("games", snapshot.games, isGame);
const gamesById = new Map(games.map((game) => [game.gameId, game]));
const chronological = [...games].sort((a, b) =>
  Date.parse(a.tipoffAtUtc) - Date.parse(b.tipoffAtUtc) || a.gameId.localeCompare(b.gameId),
);

export async function getGameById(gameId: string) {
  const game = gamesById.get(gameId);
  if (!game) throw new SeasonQueryError("Unknown gameId", 404);
  return game;
}

export async function getGames(filters: GameFilters = {}) {
  const { seasonId, teamId, category, status, round, date, from, to } = parseGameFilters(filters);
  const season = resolveSeason(seasonId);
  if (round !== undefined && round > season.roundsScheduled) throw new SeasonQueryError("Round outside season");

  return chronological.filter((game) =>
    game.seasonId === season.seasonId
    && (!teamId || game.homeTeamId === teamId || game.awayTeamId === teamId)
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
  return getGames({ teamId, seasonId });
}

export async function getLatestTeamGame(teamId: TeamId, seasonId?: SeasonId) {
  return (await getCompletedGames({ teamId, seasonId })).at(-1) ?? null;
}

export async function getNextTeamGame(teamId: TeamId, seasonId?: SeasonId) {
  return (await getUpcomingGames({ teamId, seasonId }))[0] ?? null;
}
