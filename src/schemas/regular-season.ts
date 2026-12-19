import type { ConferenceCode, Game, GameCategory, Season, SnapshotMetadata, TeamStanding } from "@/types/regular-season";
import { isTeamId } from "@/utils/team-colors";

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function isDate(value: unknown): value is string {
  return text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

function timestamp(value: unknown): value is string {
  return text(value) && /^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:\d{2})$/.test(value)
    && isDate(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
}

export function isConference(value: unknown): value is ConferenceCode {
  return value === "APL" || value === "ACL";
}

export function isCategory(value: unknown): value is GameCategory {
  return isConference(value) || value === "INT";
}

export function readMetadata(source: SnapshotMetadata): SnapshotMetadata {
  const { schemaVersion, dataVersion, generatedAsOf, isMockData } = source;
  if (schemaVersion !== "1.0" || dataVersion !== "1.1" || !timestamp(generatedAsOf) || isMockData !== true) {
    throw new Error("Invalid APBA v1.1 snapshot metadata");
  }
  return { schemaVersion, dataVersion, generatedAsOf, isMockData };
}

export function readRows<T>(name: string, rows: unknown, valid: (row: unknown) => row is T): readonly T[] {
  if (!Array.isArray(rows)) throw new Error(`Expected an array of ${name}`);
  return rows.map((row, index) => {
    if (!valid(row)) throw new Error(`Invalid ${name} at index ${index}`);
    return row;
  });
}

export function isSeason(row: unknown): row is Season {
  return object(row) && text(row.seasonId) && text(row.label) && row.phase === "regular-season"
    && (row.status === "completed" || row.status === "in-progress")
    && typeof row.isCurrent === "boolean" && typeof row.historicalDemoOnly === "boolean"
    && isDate(row.startDate) && isDate(row.endDate) && timestamp(row.standingsUpdatedAt)
    && [row.roundsScheduled, row.roundsCompleted, row.teamCount, row.conferenceCount,
      row.gamesPerTeam, row.gamesScheduled, row.gamesCompleted, row.gamesRemaining].every(count);
}

export function isGame(row: unknown): row is Game {
  if (!object(row) || !text(row.gameId) || !text(row.seasonId) || row.phase !== "regular-season"
    || !count(row.round) || row.round === 0 || !isCategory(row.category)
    || !text(row.homeTeamId) || !isTeamId(row.homeTeamId)
    || !text(row.awayTeamId) || !isTeamId(row.awayTeamId) || row.homeTeamId === row.awayTeamId
    || !text(row.venue) || !text(row.venueTimeZone) || !isDate(row.localDate)
    || !timestamp(row.tipoffAt) || !timestamp(row.tipoffAtUtc) || !row.tipoffAtUtc.endsWith("Z")
    || !row.tipoffAt.startsWith(row.localDate) || Date.parse(row.tipoffAt) !== Date.parse(row.tipoffAtUtc)) {
    return false;
  }

  if (row.status === "scheduled") {
    return [row.homeScore, row.awayScore, row.winnerTeamId, row.overtimePeriods, row.completedAt]
      .every((value) => value === null);
  }
  return row.status === "final" && count(row.homeScore) && count(row.awayScore) && row.homeScore !== row.awayScore
    && row.winnerTeamId === (row.homeScore > row.awayScore ? row.homeTeamId : row.awayTeamId)
    && count(row.overtimePeriods) && timestamp(row.completedAt);
}

function record(value: unknown) {
  return object(value) && count(value.wins) && count(value.losses);
}

export function isTeamStanding(row: unknown): row is TeamStanding {
  return object(row) && text(row.teamId) && isTeamId(row.teamId) && text(row.seasonId)
    && isConference(row.conference) && count(row.rank) && row.rank > 0
    && [row.gamesPlayed, row.wins, row.losses, row.gamesRemaining, row.pointsFor, row.pointsAgainst].every(count)
    && (row.winPercentage === null || (typeof row.winPercentage === "number" && row.winPercentage >= 0 && row.winPercentage <= 1))
    && typeof row.gamesBehind === "number" && Number.isFinite(row.gamesBehind) && row.gamesBehind >= 0
    && [row.homeRecord, row.awayRecord, row.conferenceRecord, row.interconferenceRecord, row.lastTen].every(record)
    && (row.streak === null || (object(row.streak) && (row.streak.type === "win" || row.streak.type === "loss")
      && count(row.streak.count) && row.streak.count > 0))
    && Number.isSafeInteger(row.pointDifferential)
    && [row.pointsPerGame, row.opponentPointsPerGame, row.pointDifferentialPerGame]
      .every((value) => value === null || Number.isFinite(value))
    && Array.isArray(row.recentResults) && row.recentResults.every((result) =>
      object(result) && text(result.gameId) && (result.result === "W" || result.result === "L"))
    && (row.lastGameId === null || text(row.lastGameId)) && (row.nextGameId === null || text(row.nextGameId));
}
