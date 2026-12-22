import type { Conference, GameResult } from "@/constants/theme";
import type { TeamId } from "@/types/team";

export type SeasonId = string;
export type ConferenceCode = Uppercase<Conference>;
export type GameCategory = ConferenceCode | "INT" | "ASG" | "APBA";
export type GamePhase = "regular-season" | "all-star" | "playoffs";

export interface SnapshotMetadata {
  schemaVersion: string;
  dataVersion: string;
  generatedAsOf: string;
  isMockData: boolean;
}

export interface Season {
  seasonId: SeasonId;
  label: string;
  phase: "regular-season" | "completed";
  statusScope: "regular-season" | "regular-season-and-postseason";
  regularSeasonStatus: "completed" | "in-progress";
  playoffStatus: "planning" | "completed";
  regularSeasonEndDate: string;
  allStarDate: string;
  playoffStartDate: string;
  playoffEndDate: string;
  playoffCompletedDate?: string;
  seasonCompletedAt?: string;
  championTeamId: TeamId | null;
  conferenceChampions: Record<ConferenceCode, TeamId | null>;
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
  venue: string;
  venueTimeZone: string;
  localDate: string;
  tipoffAt: string;
  tipoffAtUtc: string;
}

interface ClubFixture extends Fixture {
  homeTeamId: TeamId;
  awayTeamId: TeamId;
}

interface RegularFixture extends ClubFixture {
  phase: "regular-season";
  countsTowardStandings: true;
  round: number;
  category: ConferenceCode | "INT";
}

interface FinalScore {
  status: "final";
  homeScore: number;
  awayScore: number;
  overtimePeriods: number;
  completedAt: string;
}

interface PendingScore {
  status: "scheduled";
  homeScore: null;
  awayScore: null;
  winnerTeamId: null;
  overtimePeriods: null;
  completedAt: null;
}

export interface FinalGame extends RegularFixture, FinalScore {
  winnerTeamId: TeamId;
}

export interface ScheduledGame extends RegularFixture, PendingScore {}

export interface PlayoffGame extends ClubFixture, FinalScore {
  phase: "playoffs";
  planningOnly: false;
  countsTowardStandings: false;
  round: null;
  category: ConferenceCode | "APBA";
  winnerTeamId: TeamId;
  playoffStage: "wildcard" | "conference-semifinal" | "conference-final" | "apba-final";
  playoffStageLabel: string;
  seriesId: string;
  bestOf: number;
  seriesGameNumber: number;
}

type AllStarId = "apl-all-stars" | "acl-all-stars";
export type AllStarGame = Fixture & {
  phase: "all-star";
  countsTowardStandings: false;
  round: null;
  category: "ASG";
  homeTeamId: null;
  awayTeamId: null;
  winnerTeamId: null;
  homeParticipantId: AllStarId;
  awayParticipantId: AllStarId;
  homeParticipantLabel: string;
  awayParticipantLabel: string;
} & ((FinalScore & { winnerParticipantId: AllStarId }) | (PendingScore & { winnerParticipantId: null }));

export type Game = FinalGame | ScheduledGame | PlayoffGame | AllStarGame;

export interface GameFilters {
  seasonId?: SeasonId;
  teamId?: TeamId;
  category?: GameCategory;
  phase?: GamePhase;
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
  conferenceRank: number;
  leagueRank: number;
  leagueGamesBehind: number;
  qualification: {
    zone: PlayoffPosition;
    isFinal: boolean;
    regularSeasonRankFinal: boolean;
    status: "qualified" | "not-qualified" | "proposed-zone-only";
  };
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
