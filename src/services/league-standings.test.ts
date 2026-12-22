/** @jest-environment node */
import { getLeagueStandings, getStandings } from "@/services/standings-service";
import { rankLeague } from "@/utils/league-ranking";
import { getPlayoffPosition } from "@/utils/standings";

it.each(["2024", "2025", "2026", "2027"])("keeps independent league ranks and games behind for %s", async (seasonId) => {
  const { APL, ACL } = await getStandings(seasonId);
  const league = await getLeagueStandings(seasonId);
  expect(league).toHaveLength(20);
  expect(rankLeague([...ACL, ...APL].reverse())).toEqual(league);
  const leader = league[0];
  for (const [i, row] of league.entries()) {
    expect(row.leagueRank).toBe(i + 1);
    expect(row.leagueGamesBehind).toBe((leader.wins - row.wins + row.losses - leader.losses) / 2);
    expect(row).toMatchObject((row.conference === "APL" ? APL : ACL)[row.rank - 1]);
    if (i) expect(row.winPercentage).toBeLessThanOrEqual(league[i - 1].winPercentage!);
  }
});

it.each(["2024", "2025", "2026", "2027"])("honors the supplied regular-season tiebreaks in %s", async (seasonId) => {
  const league = await getLeagueStandings(seasonId);
  expect(league).toEqual([...league].sort((a, b) =>
    b.winPercentage! - a.winPercentage! || b.pointDifferential - a.pointDifferential
    || b.pointsFor - a.pointsFor || a.teamId.localeCompare(b.teamId)));
  for (const row of league) {
    expect(row.qualification.zone).toBe(getPlayoffPosition(row.conferenceRank));
    expect(row.qualification.isFinal).toBe(seasonId !== "2027");
    expect(row.qualification.status).toBe(seasonId !== "2027"
      ? row.conferenceRank <= 6 ? "qualified" : "not-qualified" : "proposed-zone-only");
  }
});

it("reflects the revised 2027 conference records and streaks after 14 games", async () => {
  const league = await getLeagueStandings();
  expect(league[0]).toMatchObject({ teamId: "manila-lakans", rank: 1, leagueRank: 1, wins: 9, losses: 5 });
  expect(league[2]).toMatchObject({ teamId: "manila-bayhawks", rank: 1, leagueRank: 3 });
  const byTeam = new Map(league.map((row) => [row.teamId, row]));
  for (const row of league) {
    expect(row.gamesPlayed).toBe(14);
    expect(row.wins).toBeGreaterThanOrEqual(5);
    expect(row.wins).toBeLessThanOrEqual(9);
    if (row.streak?.type === "loss") expect(row.streak.count).toBeLessThanOrEqual(3);
  }
  for (const [teamId, conference, conferenceRank, wins, losses] of [
    ["manila-bayhawks", "ACL", 1, 8, 6],
    ["jakarta-capitals", "ACL", 2, 8, 6],
    ["bangkok-emeralds", "ACL", 3, 8, 6],
    ["phnom-penh-naga", "ACL", 4, 7, 7],
    ["davao-phoenix", "ACL", 8, 6, 8],
    ["singapore-lions", "ACL", 10, 6, 8],
    ["jakarta-garuda", "APL", 3, 8, 6],
    ["hanoi-dragons", "APL", 4, 8, 6],
    ["penang-straitsmen", "APL", 6, 7, 7],
    ["surabaya-sharks", "APL", 8, 6, 8],
    ["johor-mariners", "APL", 9, 6, 8],
  ] as const) {
    expect(byTeam.get(teamId)).toMatchObject({ conference, conferenceRank, wins, losses });
  }
  expect(byTeam.get("bangkok-emeralds")?.streak).toEqual({ type: "win", count: 3 });
  expect(byTeam.get("phnom-penh-naga")?.streak).toEqual({ type: "win", count: 2 });
});
