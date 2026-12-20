import type { Conference, GameResult } from "@/constants/theme";
import type { TeamId } from "@/types/team";

export type SeasonId = string;
export type ConferenceCode = Uppercase<Conference>;
export type GameCategory = ConferenceCode | "INT";
type Phase = "regular-season";

export interface SnapshotMetadata {
  schemaVersion: string;
  dataVersion: string;
  generatedAsOf: string;
  isMockData: boolean;
}

export interface Season {
  seasonId: SeasonId;
  label: string;
  phase: Phase;
  status: "completed" | "in-progress";
  isCurrent: boolean;
  startDate: string;
  endDate: string;
  roundsScheduled: number;
  roundsCompleted: number;
  teamCount: number;
  conferenceCount: number;
  gamesPerTeam: number;
  gamesScheduled: number;
  gamesCompleted: number;
  gamesRemaining: number;
  standingsUpdatedAt: string;
  historicalDemoOnly: boolean;
}

interface Fixture {
  gameId: string;
  seasonId: SeasonId;
  phase: Phase;
  round: number;
  category: GameCategory;
  homeTeamId: TeamId;
  awayTeamId: TeamId;
  venue: string;
  venueTimeZone: string;
  localDate: string;
  tipoffAt: string;
  tipoffAtUtc: string;
}

export interface FinalGame extends Fixture {
  status: "final";
  homeScore: number;
  awayScore: number;
  winnerTeamId: TeamId;
  overtimePeriods: number;
  completedAt: string;
}

export interface ScheduledGame extends Fixture {
  status: "scheduled";
  homeScore: null;
  awayScore: null;
  winnerTeamId: null;
  overtimePeriods: null;
  completedAt: null;
}

export type Game = FinalGame | ScheduledGame;

export interface GameFilters {
  seasonId?: SeasonId;
  teamId?: TeamId;
  category?: GameCategory;
  status?: Game["status"];
  round?: number;
  /** Inclusive calendar dates at the home venue. */
  date?: string;
  from?: string;
  to?: string;
}

export interface GameRecord {
  wins: number;
  losses: number;
}

export interface TeamStanding extends GameRecord {
  teamId: TeamId;
  seasonId: SeasonId;
  conference: ConferenceCode;
  rank: number;
  gamesPlayed: number;
  winPercentage: number | null;
  gamesBehind: number;
  gamesRemaining: number;
  homeRecord: GameRecord;
  awayRecord: GameRecord;
  conferenceRecord: GameRecord;
  interconferenceRecord: GameRecord;
  lastTen: GameRecord;
  streak: { type: GameResult; count: number } | null;
  pointsFor: number;
  pointsAgainst: number;
  pointDifferential: number;
  pointsPerGame: number | null;
  opponentPointsPerGame: number | null;
  pointDifferentialPerGame: number | null;
  recentResults: { gameId: string; result: "W" | "L" }[];
  lastGameId: string | null;
  nextGameId: string | null;
}

export type ConferenceStandings = Record<ConferenceCode, readonly TeamStanding[]>;

export type StandingsView = "ALL" | ConferenceCode | "APBA";
export type PlayoffPosition = "semifinal" | "wildcard" | "outside";

export interface LeagueStanding extends TeamStanding {
  /** The original rank and gamesBehind remain conference-specific. */
  leagueRank: number;
  leagueGamesBehind: number;
}
