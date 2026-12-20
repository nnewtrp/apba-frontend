import type { FinalGame, LeagueStanding, TeamStanding } from "@/types/regular-season";

function differential(row: TeamStanding) {
  return row.gamesPlayed ? row.pointDifferential / row.gamesPlayed : 0;
}

// Every tied team is measured against the same original group, before sorting.
function breakTie(group: TeamStanding[], games: readonly FinalGame[]) {
  if (group.length < 2) return group;
  const records = new Map(group.map(({ teamId }) => [teamId, { wins: 0, played: 0 }]));
  for (const game of games) {
    const home = records.get(game.homeTeamId);
    const away = records.get(game.awayTeamId);
    if (!home || !away) continue;
    home.played++;
    away.played++;
    if (game.winnerTeamId === game.homeTeamId) home.wins++;
    else away.wins++;
  }

  // Skip head-to-head for the entire group if anyone has no comparable result.
  const comparable = [...records.values()].every(({ played }) => played > 0);
  function headToHead(team: TeamStanding) {
    const record = records.get(team.teamId)!;
    return comparable ? record.wins / record.played : 0;
  }

  return group.sort((a, b) => headToHead(b) - headToHead(a)
    || differential(b) - differential(a) || a.teamId.localeCompare(b.teamId, "en"));
}

export function rankLeague(rows: readonly TeamStanding[], games: readonly FinalGame[]): LeagueStanding[] {
  const groups = new Map<number, TeamStanding[]>();
  for (const row of rows) {
    const percentage = row.winPercentage ?? -1;
    const group = groups.get(percentage);
    if (group) group.push(row);
    else groups.set(percentage, [row]);
  }
  const ranked = [...groups].sort(([a], [b]) => b - a).flatMap(([, group]) => breakTie(group, games));
  const leader = ranked[0];
  return ranked.map((row, index) => ({
    ...row,
    leagueRank: index + 1,
    leagueGamesBehind: (leader.wins - row.wins + row.losses - leader.losses) / 2,
  }));
}
