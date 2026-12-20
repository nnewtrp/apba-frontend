/** @jest-environment node */
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import { getGamesForDate } from "@/services/games-calendar-service";
import { getCurrentSeason, getSeasons } from "@/services/season-service";
import { boundDate, defaultGamesDate, formatTipoff, getDateStrip, shiftDate, type GamesSelection } from "@/utils/games";

const initial: GamesSelection = { seasonId: "2026-27", competition: "ALL", date: "2026-12-20" };

it("anchors the simulation in Bangkok and orders simultaneous tip-offs by game ID", async () => {
  const current = await getCurrentSeason();
  expect(APBA_MOCK_CLOCK).toEqual({
    currentDate: initial.date, currentDateTime: "2026-12-20T00:00:00+07:00", timeZone: "Asia/Bangkok",
  });
  expect(defaultGamesDate(current, current.seasonId)).toBe(initial.date);
  expect(getDateStrip(initial.date, current)).toEqual([
    "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23",
  ]);
  const { games, dates } = await getGamesForDate(initial);
  expect(games.map((g) => [g.awayTeamId, g.homeTeamId, g.category, formatTipoff(g.tipoffAtUtc, "en")])).toEqual([
    ["davao-phoenix", "bangkok-emeralds", "ACL", "15:00"],
    ["phnom-penh-naga", "chiang-mai-highlanders", "ACL", "16:00"],
    ["johor-mariners", "jakarta-garuda", "APL", "17:30"],
    ["manila-bayhawks", "kuala-lumpur-skyliners", "ACL", "17:30"],
    ["jakarta-capitals", "saigon-navigators", "INT", "19:30"],
  ]);
  expect(games.every((game) => game.status === "scheduled")).toBe(true);
  expect(dates.filter((date) => getDateStrip(initial.date, current).includes(date)))
    .toEqual(["2026-12-17", "2026-12-20", "2026-12-21"]);
});

it.each([["ALL", 5], ["APL", 1], ["ACL", 3], ["INT", 1]] as const)(
  "finds %s fixtures on the simulation date", async (competition, count) => {
    expect((await getGamesForDate({ ...initial, competition })).games).toHaveLength(count);
  },
);

it("uses UTC instants even when the displayed calendar day differs from the venue", async () => {
  const { games } = await getGamesForDate({ ...initial, date: "2026-12-19" }, "Pacific/Honolulu");
  expect(games.map((game) => game.tipoffAtUtc)).toEqual(["2026-12-20T08:00:00Z", "2026-12-20T09:00:00Z"]);
  expect(games[0].localDate).toBe("2026-12-20");
});

it("finds surrounding dates from the same team and competition across home and away games", async () => {
  const teamId = "manila-lakans";
  const fixtures = await getGames({ teamId, category: "APL" });
  const result = await getGamesForDate({ ...initial, competition: "APL", teamId });
  expect(result.games).toHaveLength(0);
  expect(result.dates).toEqual(fixtures.map((game) => game.localDate));
  expect(result.dates).toHaveLength(18);
  expect(result.previous).toBe(result.dates.filter((day) => day < initial.date).at(-1));
  expect(result.next).toBe(result.dates.find((day) => day > initial.date));
  expect((await getGamesForDate({ ...initial, competition: "ACL", teamId })).dates).toHaveLength(0);
});

it("respects season bounds, year changes and each season's competition totals", async () => {
  expect(shiftDate("2026-12-28", 7)).toBe("2027-01-04");
  for (const season of await getSeasons()) {
    const { seasonId, startDate, endDate } = season;
    expect(boundDate(shiftDate(startDate, -7), season)).toBe(startDate);
    expect(boundDate(shiftDate(endDate, 7), season)).toBe(endDate);
    expect(getDateStrip(startDate, season)[0]).toBe(startDate);
    expect(getDateStrip(endDate, season).at(-1)).toBe(endDate);
    const games = await getGames({ seasonId });
    expect(games).toHaveLength(season.gamesScheduled);
    for (const category of ["APL", "ACL", "INT"]) {
      expect(games.filter((game) => game.category === category)).toHaveLength(category === "INT" ? 200 : 90);
    }
    if (season.status === "completed") {
      expect(defaultGamesDate(season, initial.seasonId)).toBe(endDate);
      expect(games.at(-1)?.localDate).toBe(endDate);
      expect(games.every((game) => game.status === "final")).toBe(true);
    }
  }
});
