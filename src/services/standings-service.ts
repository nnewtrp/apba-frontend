import "server-only";
import { isTeamStanding, readMetadata, readRows } from "@/schemas/regular-season";
import { parseConference, parseTeamId, SeasonQueryError } from "@/schemas/season-filters";
import { resolveSeason } from "@/services/season-service";
import type { ConferenceCode, ConferenceStandings, SeasonId } from "@/types/regular-season";
import type { TeamId } from "@/types/team";
import { rankLeague } from "@/utils/league-ranking";
import snapshot from "../../mocks/data/standings.json";

export const standingsMetadata = { ...readMetadata(snapshot), rankingPolicy: snapshot.rankingPolicy };
const standings = readRows("standings", snapshot.standings, isTeamStanding);

export async function getStandings(seasonId?: SeasonId): Promise<ConferenceStandings> {
  const season = resolveSeason(seasonId);
  const rows = standings.filter((row) => row.seasonId === season.seasonId);
  const ranked = (conference: ConferenceCode) =>
    rows.filter((row) => row.conference === conference).sort((a, b) => a.rank - b.rank);

  return { APL: ranked("APL"), ACL: ranked("ACL") };
}

export async function getConferenceStandings(conference: ConferenceCode, seasonId?: SeasonId) {
  return (await getStandings(seasonId))[parseConference(conference)];
}

export async function getLeagueStandings(seasonId?: SeasonId) {
  const { getCompletedGames } = await import("@/services/game-service");
  const [tables, games] = await Promise.all([getStandings(seasonId), getCompletedGames({ seasonId })]);
  return rankLeague([...tables.APL, ...tables.ACL], games);
}

export async function getTeamStanding(teamId: TeamId, seasonId?: SeasonId) {
  const season = resolveSeason(seasonId);
  parseTeamId(teamId);
  const standing = standings.find((row) => row.teamId === teamId && row.seasonId === season.seasonId);
  if (!standing) throw new SeasonQueryError("Standing not found", 404);
  return standing;
}

export async function getTopTeams(conference: ConferenceCode, limit: number, seasonId?: SeasonId) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new SeasonQueryError("Invalid team limit");
  return (await getConferenceStandings(conference, seasonId)).slice(0, limit);
}
