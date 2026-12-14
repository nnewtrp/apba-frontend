import { getTeamProfileBySlug } from "@/services/team-service";
import type { TeamId } from "@/types/team";
import type { OverviewGame, TeamOverviewData, TeamOverviewSources, TeamRecentResult } from "@/types/team-overview";

export function getTeamPerformance(slug: TeamId, { seasonId, standings }: TeamOverviewSources) {
  return standings?.find((standing) => standing.slug === slug && standing.seasonId === seasonId) ?? null;
}

function getTeamGames(slug: TeamId, { seasonId, games = [] }: TeamOverviewSources) {
  return games.filter((game) =>
    game.seasonId === seasonId && (game.home.slug === slug || game.away.slug === slug),
  );
}

export function getNextTeamGame(slug: TeamId, sources: TeamOverviewSources, now?: number) {
  const scheduled = getTeamGames(slug, sources).filter((game) => game.status === "scheduled");
  if (scheduled.length === 0) return null;

  const cutoff = now ?? Date.now();
  return scheduled
    .filter((game) => Date.parse(game.startsAt) >= cutoff)
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))[0] ?? null;
}

function getResult(slug: TeamId, game: OverviewGame): TeamRecentResult | undefined {
  const score = game.finalScore;
  if (game.status !== "completed" || !score || !Number.isFinite(Date.parse(game.startsAt))
    || !Number.isInteger(score.home) || !Number.isInteger(score.away)
    || Math.min(score.home, score.away) < 0 || score.home === score.away) return;

  const atHome = game.home.slug === slug;
  const teamScore = atHome ? score.home : score.away;
  const opponentScore = atHome ? score.away : score.home;

  return {
    game,
    opponent: atHome ? game.away : game.home,
    designation: atHome ? "Home" : "Away",
    teamScore,
    opponentScore,
    result: teamScore > opponentScore ? "win" : "loss",
  };
}

export function getRecentTeamResults(slug: TeamId, sources: TeamOverviewSources, limit = 5) {
  return getTeamGames(slug, sources)
    .flatMap((game) => getResult(slug, game) ?? [])
    .sort((first, second) => Date.parse(second.game.startsAt) - Date.parse(first.game.startsAt))
    .slice(0, limit);
}

export function getTeamRosterPreview(slug: TeamId, { seasonId, roster = [] }: TeamOverviewSources, limit = 5) {
  return roster.filter((member) => member.teamSlug === slug && member.seasonId === seasonId)
    .sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)))
    .slice(0, limit);
}

export function getLatestTeamNews(
  slug: TeamId,
  { publishedNews = [] }: TeamOverviewSources,
  limit = 3,
  now?: number,
) {
  const stories = publishedNews.filter((story) => story.teamSlugs.includes(slug));
  if (stories.length === 0) return [];

  const cutoff = now ?? Date.now();
  return stories.filter((story) => Date.parse(story.publishedAt) <= cutoff)
    .sort((first, second) => Date.parse(second.publishedAt) - Date.parse(first.publishedAt))
    .slice(0, limit);
}

export async function getTeamOverviewBySlug(slug: string, sources: TeamOverviewSources = {}): Promise<TeamOverviewData | undefined> {
  const team = await getTeamProfileBySlug(slug);
  if (!team) return;

  return {
    team,
    performance: getTeamPerformance(team.slug, sources),
    nextGame: getNextTeamGame(team.slug, sources),
    recentResults: getRecentTeamResults(team.slug, sources),
    rosterPreview: getTeamRosterPreview(team.slug, sources),
    latestNews: getLatestTeamNews(team.slug, sources),
  };
}
