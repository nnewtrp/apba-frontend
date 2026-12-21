import type { GameResult } from "@/constants/theme";
import type { FinalGame, ScheduledGame, Season, SeasonId, TeamStanding } from "@/types/regular-season";
import type { RosterPlayer } from "@/types/roster";
import type { Team, TeamId, TeamProfile } from "@/types/team";

export interface OverviewGame extends ScheduledGame {
  home: Team;
  away: Team;
}

export interface TeamRecentResult {
  game: FinalGame;
  opponent: Team;
  designation: "home" | "away";
  teamScore: number;
  opponentScore: number;
  result: GameResult;
}

export interface TeamOverviewPerformance {
  seasonId: SeasonId;
  seasonStatus: Season["status"];
  standing: TeamStanding | null;
  nextGame: OverviewGame | null;
  recentResults: readonly TeamRecentResult[];
}

interface OverviewImage {
  src: `/${string}`;
  width: number;
  height: number;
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
  publishedNews?: readonly OverviewNewsArticle[];
}

export interface TeamOverviewData {
  team: TeamProfile;
  performance: TeamOverviewPerformance | null;
  rosterPreview: readonly RosterPlayer[];
  latestNews: readonly OverviewNewsArticle[];
}
