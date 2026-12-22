import type { TeamStanding } from "@/types/regular-season";

// The snapshot supplies the regular-season tiebreaks and games behind for both views.
export function rankLeague(rows: readonly TeamStanding[]) {
  return [...rows].sort((a, b) => a.leagueRank - b.leagueRank);
}
