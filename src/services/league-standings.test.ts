/** @jest-environment node */
import { getCompletedGames } from "@/services/game-service";
import { getLeagueStandings, getStandings } from "@/services/standings-service";
import { rankLeague } from "@/utils/league-ranking";
import { getPlayoffPosition } from "@/utils/standings";

it.each(["2024-25", "2025-26", "2026-27"])("keeps independent league ranks and games behind for %s", async (seasonId) => {
  const { APL, ACL } = await getStandings(seasonId);
  const games = await getCompletedGames({ seasonId });
  const league = await getLeagueStandings(seasonId);
  expect(league).toHaveLength(20);
  expect(rankLeague([...ACL, ...APL].reverse(), [...games].reverse())).toEqual(league);
  const leader = league[0];
  for (const [i, row] of league.entries()) {
    expect(row.leagueRank).toBe(i + 1);
    expect(row.leagueGamesBehind).toBe((leader.wins - row.wins + row.losses - leader.losses) / 2);
    expect(row).toMatchObject((row.conference === "APL" ? APL : ACL)[row.rank - 1]);
    if (i) expect(row.winPercentage).toBeLessThanOrEqual(league[i - 1].winPercentage!);
  }
});

it("orders whole tied groups by head-to-head percentage, then differential and slug", async () => {
  const league = await getLeagueStandings("2026-27");
  const tied = league.filter((row) => row.wins === 10);
  expect(tied.map((row) => row.teamId)).toEqual(["bangkok-emeralds", "singapore-lions", "da-nang-waves"]);
  const games = await getCompletedGames({ seasonId: "2026-27", teamId: "bangkok-emeralds" });
  const incomplete = games.filter((game) => [game.homeTeamId, game.awayTeamId].includes("da-nang-waves"));
  const byDifferential = [...tied].sort((a, b) => b.pointDifferential - a.pointDifferential);
  expect(rankLeague(tied, incomplete).map((row) => row.teamId)).toEqual(byDifferential.map((row) => row.teamId));
  const equal = tied.map((row) => ({ ...row, pointDifferential: 0, pointDifferentialPerGame: 0 }));
  expect(rankLeague(equal, []).map((row) => row.teamId)).toEqual(tied.map((row) => row.teamId).sort());
});

it("matches the approved current records and uses conference rank for qualification", async () => {
  const league = await getLeagueStandings();
  for (const [teamId, rank, wins, losses] of [
    ["manila-lakans", 1, 18, 6], ["jakarta-garuda", 2, 16, 8], ["penang-straitsmen", 5, 12, 12],
    ["manila-bayhawks", 1, 19, 5], ["jakarta-capitals", 2, 15, 9], ["chiang-mai-highlanders", 5, 11, 13],
  ] as const) {
    expect(league.find((row) => row.teamId === teamId)).toMatchObject({ rank, wins, losses });
  }
  expect(league[1]).toMatchObject({ teamId: "manila-lakans", rank: 1, leagueRank: 2, gamesBehind: 0, leagueGamesBehind: 1 });
  expect(getPlayoffPosition(league[3].rank)).toBe("semifinal");
  expect(getPlayoffPosition(league[8].rank)).toBe("wildcard");
  expect(getPlayoffPosition(league[19].rank)).toBe("outside");
});
