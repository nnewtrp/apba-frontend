import "server-only";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import { getPlayerById } from "@/services/roster-service";
import { getCurrentSeason } from "@/services/season-service";
import { getStandings } from "@/services/standings-service";
import { getTeams } from "@/services/team-service";
import type { Game } from "@/types/regular-season";
import type { Team, TeamId } from "@/types/team";
import type { OverviewNewsArticle } from "@/types/team-overview";
import { normalizeInternalPath } from "@/utils/navigation";

export type HomeTeams = ReadonlyMap<TeamId, Team>;

const categories = ["PPG", "RPG", "APG"] as const;
type PlayerAverages = {
  seasonId: string;
  playerId: string;
  gamesPlayed: number;
} & Record<(typeof categories)[number], number>;

// v3.3 supplies rosters and team totals only. Keep optional feeds separate from them.
type HomeSources = {
  publishedNews?: readonly (OverviewNewsArticle & { featured?: boolean })[];
  playerStats?: readonly PlayerAverages[];
};

export function selectHomeGames(games: readonly Game[]) {
  const now = Date.parse(APBA_MOCK_CLOCK.currentDateTime);
  const results = games.filter((game) => game.status === "final")
    .filter((game) => Date.parse(game.completedAt) <= now)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, 10);
  // The public games service already orders fixtures by UTC tip-off and ID.
  const upcoming = games.filter((game) => game.status === "scheduled" && Date.parse(game.tipoffAtUtc) >= now)
    .slice(0, 10);
  // Show both results and fixtures in the first desktop viewport.
  const recent = results.slice(0, Math.max(2, 10 - upcoming.length));
  const all = [...recent, ...upcoming.slice(0, 10 - recent.length)]
    .sort((a, b) => Date.parse(a.tipoffAtUtc) - Date.parse(b.tipoffAtUtc));

  return { all, results, upcoming };
}

function selectNews({ publishedNews = [] }: HomeSources) {
  const now = Date.parse(APBA_MOCK_CLOCK.currentDateTime);
  return publishedNews.filter((story) =>
    story.headline.trim() && normalizeInternalPath(story.href) && Date.parse(story.publishedAt) <= now,
  ).sort((a, b) => Number(!!b.featured) - Number(!!a.featured)
    || Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 3);
}

function selectLeaders({ playerStats = [] }: HomeSources, seasonId: string, teams: HomeTeams) {
  const eligible = playerStats.flatMap((row) => {
    if (row.seasonId !== seasonId || !Number.isInteger(row.gamesPlayed) || row.gamesPlayed <= 0) return [];
    const player = getPlayerById(row.playerId);
    const team = player && teams.get(player.teamSlug);
    return player && team ? [{ row, player, team }] : [];
  });
  return categories.flatMap((category) => {
    const leader = eligible.filter(({ row }) => Number.isFinite(row[category]) && row[category] >= 0)
      .sort((a, b) => b.row[category] - a.row[category])[0];
    return leader ? [{ category, value: leader.row[category], player: leader.player, team: leader.team }] : [];
  });
}

export async function getHomeData(sources: HomeSources = {}) {
  const season = await getCurrentSeason();
  const [games, standings, teams] = await Promise.all([
    getGames({ seasonId: season.seasonId }), getStandings(season.seasonId), getTeams(),
  ]);
  const teamById = new Map(teams.map((team) => [team.slug, team]));
  const gameCenter = selectHomeGames(games.filter((game) => game.phase === "all-star"
    || (teamById.has(game.awayTeamId) && teamById.has(game.homeTeamId))));
  const event = games.find((game) => game.phase === "all-star" && game.status === "scheduled"
    && game.localDate === APBA_MOCK_CLOCK.currentDate
    && Date.parse(game.tipoffAtUtc) >= Date.parse(APBA_MOCK_CLOCK.currentDateTime));

  return {
    season, teams, teamById, standings, gameCenter, event,
    articles: selectNews(sources),
    leaders: selectLeaders(sources, season.seasonId, teamById),
  };
}

export type HomeData = Awaited<ReturnType<typeof getHomeData>>;
