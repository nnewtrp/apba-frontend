import type { PlayoffGame } from "./regular-season";
import type { Team } from "./team";

export type BracketTeam = Pick<Team, "slug" | "city" | "nickname" | "name" | "logos" | "conference"> & {
  seed: number;
};

export type SeriesParticipant =
  | { team: BracketTeam; wins: number; winner: boolean }
  | { team: null; wins: null; winner: false; placeholder: string };

export type SeriesGame = Pick<PlayoffGame,
  "gameId" | "seriesGameNumber" | "localDate" | "venue" | "awayScore" | "homeScore" | "overtimePeriods"
> & { away: string; home: string; location?: string };

export interface BracketSeries {
  seriesId: string;
  label: string;
  bestOf: number;
  participants: SeriesParticipant[];
  sources: string[];
  games: SeriesGame[];
}

export interface ConferenceBracket {
  wildcards: BracketSeries[];
  semifinals: BracketSeries[];
  final: BracketSeries;
}

export interface PlayoffBracketData {
  seasonId: string;
  APL: ConferenceBracket;
  ACL: ConferenceBracket;
  final: BracketSeries;
  champion: { team: BracketTeam; result: string } | null;
}
