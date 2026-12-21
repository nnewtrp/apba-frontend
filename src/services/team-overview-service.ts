import "server-only";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getTeamGames } from "@/services/game-service";
import { getTeamPinnedPlayers } from "@/services/roster-service";
import { getCurrentSeason } from "@/services/season-service";
import { getConferenceStandings } from "@/services/standings-service";
import { getTeamProfileBySlug, getTeams } from "@/services/team-service";
import type { FinalGame, ScheduledGame } from "@/types/regular-season";
import type { Team, TeamId } from "@/types/team";
import type { TeamOverviewData, TeamOverviewPerformance, TeamOverviewSources, TeamRecentResult } from "@/types/team-overview";

async function getTeamPerformance(team: Team): Promise<TeamOverviewPerformance> {
  const { seasonId, status } = await getCurrentSeason();
  const [standings, games, teams] = await Promise.all([
    getConferenceStandings(team.conference === "apl" ? "APL" : "ACL", seasonId),
    getTeamGames(team.slug, seasonId),
    getTeams(),
  ]);
  const teamById = new Map(teams.map((item) => [item.slug, item]));
  function participant(id: TeamId) {
    const entry = teamById.get(id);
    if (!entry) throw new Error(`Missing team for fixture: ${id}`);
    return entry;
  }

  // The games service validates regular-season scores and winners and orders by UTC tip-off, then ID.
  const now = Date.parse(APBA_MOCK_CLOCK.currentDateTime);
  const next = games.find((game): game is ScheduledGame =>
    game.status === "scheduled" && Date.parse(game.tipoffAtUtc) >= now,
  );
  const recentResults = games
    .filter((game): game is FinalGame => game.status === "final" && Date.parse(game.completedAt) <= now)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)
      || Date.parse(b.tipoffAtUtc) - Date.parse(a.tipoffAtUtc) || a.gameId.localeCompare(b.gameId))
    .slice(0, 5)
    .map((game): TeamRecentResult => {
      const home = game.homeTeamId === team.slug;
      return {
        game,
        opponent: participant(home ? game.awayTeamId : game.homeTeamId),
        designation: home ? "home" : "away",
        teamScore: home ? game.homeScore : game.awayScore,
        opponentScore: home ? game.awayScore : game.homeScore,
        result: game.winnerTeamId === team.slug ? "win" : "loss",
      };
    });

  return {
    seasonId,
    seasonStatus: status,
    standing: standings.find((row) => row.teamId === team.slug) ?? null,
    nextGame: next ? { ...next, home: participant(next.homeTeamId), away: participant(next.awayTeamId) } : null,
    recentResults,
  };
}

export function getLatestTeamNews(
  slug: TeamId,
  { publishedNews = [] }: TeamOverviewSources,
  limit = 3,
  now?: number,
) {
  const stories = publishedNews.filter((story) => story.teamSlugs.includes(slug));
  if (stories.length === 0) return [];

  const cutoff = now ?? Date.parse(APBA_MOCK_CLOCK.currentDateTime);
  return stories.filter((story) => Date.parse(story.publishedAt) <= cutoff)
    .sort((first, second) => Date.parse(second.publishedAt) - Date.parse(first.publishedAt))
    .slice(0, limit);
}

export async function getTeamOverviewBySlug(slug: string, sources: TeamOverviewSources = {}): Promise<TeamOverviewData | undefined> {
  const team = await getTeamProfileBySlug(slug);
  if (!team) return;

  return {
    team,
    performance: await getTeamPerformance(team).catch((error) => {
      console.error("Unable to load team performance", error);
      return null;
    }),
    rosterPreview: getTeamPinnedPlayers(team.slug),
    latestNews: getLatestTeamNews(team.slug, sources),
  };
}
