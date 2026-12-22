/** @jest-environment node */
import { GET as games } from "@/app/api/games/route";
import { GET as game } from "@/app/api/games/[gameId]/route";
import { GET as seasons } from "@/app/api/seasons/route";
import { GET as season } from "@/app/api/seasons/[seasonId]/route";
import { GET as standings } from "@/app/api/standings/route";
import { isGame, isSeason, isTeamStanding } from "@/schemas/regular-season";
import {
  getCompletedGames, getGameById, getGames, getLatestTeamGame, getNextTeamGame, getTeamGames, getUpcomingGames,
} from "@/services/game-service";
import { getCurrentSeason, getSeasonById, getSeasonOptions, getSeasons } from "@/services/season-service";
import { getConferenceStandings, getStandings, getTeamStanding, getTopTeams } from "@/services/standings-service";
import {
  formatGamesBehind, formatPointDifferential, formatPointsPerGame, formatRecord, formatStreak, formatWinPercentage,
} from "@/utils/standings";

const teamId = "manila-lakans";
const request = (path: string) => new Request(`http://localhost/api/${path}`);

it("uses the configured current season and newest-first options", async () => {
  const current = await getCurrentSeason();
  expect(current.seasonId).toBe("2027");
  expect(await getSeasonById(current.seasonId)).toEqual(current);
  expect(await getSeasonOptions()).toEqual(["2027", "2026", "2025", "2024"].map((value) => ({ value, label: value })));
  expect(await (await seasons(request("seasons"))).json()).toMatchObject({
    dataVersion: "3.3", currentSeasonId: current.seasonId, seasons: await getSeasons(),
  });
  for (const seasonId of ["current", current.seasonId]) {
    const response = await season(request(`seasons/${seasonId}`), { params: Promise.resolve({ seasonId }) });
    expect((await response.json()).season).toEqual(current);
  }
});

it("keeps conference ranks separate and honors the supplied order for ties", async () => {
  const tables = await getStandings("2025-26");
  expect(Object.keys(tables).sort()).toEqual(["ACL", "APL"]);
  for (const conference of ["APL", "ACL"] as const) {
    const rows = tables[conference];
    expect(rows.map((row) => row.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(rows.every((row) => row.conference === conference && row.seasonId === "2025")).toBe(true);
    expect(await getTopTeams(conference, 5, "2025-26")).toEqual(rows.slice(0, 5));
  }
  const all = await standings(request("standings?seasonId=2025-26"));
  expect((await all.json()).standings).toEqual(tables);
  const apl = await standings(request("standings?conference=APL"));
  expect((await apl.json()).standings).toEqual(await getConferenceStandings("APL"));
  const team = await standings(request(`standings?teamId=${teamId}`));
  expect((await team.json()).standing).toEqual(await getTeamStanding(teamId));
});

it("links chronological home and away fixtures to last and next game IDs without consulting today's date", async () => {
  const teamGames = await getTeamGames(teamId);
  expect(teamGames).toHaveLength(38);
  expect(teamGames.filter((g) => g.homeTeamId === teamId)).toHaveLength(19);
  expect(teamGames.filter((g) => g.awayTeamId === teamId)).toHaveLength(19);
  expect(await getCompletedGames()).toHaveLength(140);
  expect(await getUpcomingGames({ phase: "regular-season" })).toHaveLength(240);
  const row = await getTeamStanding(teamId);
  expect((await getLatestTeamGame(teamId))?.gameId).toBe(row.lastGameId);
  expect((await getNextTeamGame(teamId))?.gameId).toBe(row.nextGameId);
  expect(await getNextTeamGame(teamId, "2024-25")).toBeNull();
  const gameId = "APBA-2024-25-R01-G01";
  const response = await game(request(`games/${gameId}`), { params: Promise.resolve({ gameId }) });
  expect((await response.json()).game).toEqual(await getGameById("APBA-2024-R03-G04"));
});

it("combines season, team, status, category, round and inclusive venue dates in UTC order", async () => {
  const results = await getGames({ seasonId: "2024-25" });
  const times = results.map((g) => Date.parse(g.tipoffAtUtc));
  expect(times).toHaveLength(409);
  expect(times).toEqual([...times].sort((a, b) => a - b));
  const path = "games?seasonId=2024-25&teamId=penang-straitsmen&round=3&category=INT&status=final&date=2024-03-09";
  const response = await games(request(path));
  expect((await response.json()).games).toEqual([await getGameById("APBA-2024-R03-G04")]);
  const from = "2024-03-09", to = "2024-03-15";
  expect(await getGames({ seasonId: "2024-25", from, to })).toEqual(
    results.filter((g) => g.localDate >= from && g.localDate <= to),
  );
  expect(await getGames({ seasonId: "2025-26", status: "scheduled" })).toEqual([]);
});

it.each([
  ["games?phase=planning", 400], ["games?round=0", 400], ["games?round=39", 400], ["games?round=1.5", 400],
  ["games?date=2026-02-29", 400], ["games?from=2026-09-10&to=2026-09-01", 400],
  ["games?date=2026-09-06&from=2026-09-01", 400], ["games?category=XYZ", 400],
  ["games?status=live", 400], ["games?status=final&status=scheduled", 400],
  ["games?teamId=unknown", 404], ["games?seasonId=unknown", 404], ["games?foo=bar", 400],
  ["standings?conference=INT", 400], ["standings?teamId=bad", 404], ["standings?seasonId=", 404],
  ["standings?conference=ACL&teamId=manila-lakans", 404],
] as const)("rejects %s with HTTP %i", async (path, status) => {
  const handler = path.startsWith("games") ? games : standings;
  const response = await handler(request(path));
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error: expect.any(String) });
});

it("rejects unknown season and game resources", async () => {
  expect((await game(request("games/bad"), { params: Promise.resolve({ gameId: "bad" }) })).status).toBe(404);
  expect((await season(request("seasons/bad"), { params: Promise.resolve({ seasonId: "bad" }) })).status).toBe(404);
});

it("rejects invalid snapshot shapes", async () => {
  expect(isSeason({ ...await getCurrentSeason(), status: "live" })).toBe(false);
  expect(isGame({ ...(await getUpcomingGames())[0], homeScore: 0 })).toBe(false);
  expect(isGame({ ...(await getCompletedGames())[0], winnerTeamId: null })).toBe(false);
  expect(isTeamStanding({ ...await getTeamStanding(teamId), streak: { type: "W", count: 3 } })).toBe(false);
});

it("formats standings only for display", () => {
  expect(formatWinPercentage(0.75)).toBe(".750");
  expect(formatWinPercentage(1)).toBe("1.000");
  expect(formatWinPercentage(null)).toBe("—");
  expect(formatGamesBehind(2)).toBe("2.0");
  expect(formatGamesBehind(0)).toBe("—");
  expect(formatRecord({ wins: 10, losses: 2 })).toBe("10–2");
  expect(formatStreak({ type: "win", count: 3 })).toBe("W3");
  expect(formatStreak({ type: "loss", count: 2 })).toBe("L2");
  expect(formatStreak(null)).toBe("—");
  expect(formatPointsPerGame(97.816)).toBe("97.8");
  expect(formatPointDifferential(11.447)).toBe("+11.4");
  expect(formatPointDifferential(-3.417)).toBe("-3.4");
});
