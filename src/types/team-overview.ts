import type { GameCategory, GameResult, GameStatus } from "@/constants/theme";
import type { Team, TeamId, TeamProfile } from "@/types/team";

export interface TeamPerformance {
  slug: TeamId;
  seasonId: string;
  wins: number;
  losses: number;
  conferenceRank?: number;
}

type MatchupTeam = Pick<Team, "slug" | "city" | "nickname" | "name" | "logos" | "colors">;

export interface OverviewGame {
  id: string;
  seasonId: string;
  status: GameStatus;
  startsAt: string;
  timeZone: string;
  category: GameCategory;
  venue: string;
  home: MatchupTeam;
  away: MatchupTeam;
  finalScore?: { home: number; away: number };
}

export interface TeamRecentResult {
  game: OverviewGame;
  opponent: MatchupTeam;
  designation: "Home" | "Away";
  teamScore: number;
  opponentScore: number;
  result: GameResult;
}

interface OverviewImage {
  src: `/${string}`;
  width: number;
  height: number;
}

export interface OverviewRosterMember {
  id: string;
  teamSlug: TeamId;
  seasonId: string;
  name: string;
  number: string;
  position: string;
  featured?: boolean;
  photo?: OverviewImage;
}

export interface OverviewNewsArticle {
  href: `/${string}`;
  headline: string;
  category: string;
  publishedAt: string;
  teamSlugs: readonly TeamId[];
  thumbnail?: OverviewImage;
}

export interface TeamOverviewSources {
  seasonId?: string;
  standings?: readonly TeamPerformance[];
  games?: readonly OverviewGame[];
  roster?: readonly OverviewRosterMember[];
  publishedNews?: readonly OverviewNewsArticle[];
}

export interface TeamOverviewData {
  team: TeamProfile;
  performance: TeamPerformance | null;
  nextGame: OverviewGame | null;
  recentResults: readonly TeamRecentResult[];
  rosterPreview: readonly OverviewRosterMember[];
  latestNews: readonly OverviewNewsArticle[];
}
