/** @jest-environment node */
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import { getGamesForDate } from "@/services/games-calendar-service";
import { getCurrentSeason, getSeasons } from "@/services/season-service";
import { boundDate, defaultGamesDate, formatTipoff, getDateStrip, shiftDate, type GamesSelection } from "@/utils/games";

const initial: GamesSelection = { seasonId: "2027", competition: "ALL", date: "2027-05-25" };

it("opens on the mock Tuesday and links to adjacent published dates", async () => {
  const current = await getCurrentSeason();
  expect(APBA_MOCK_CLOCK).toEqual({
    currentDate: initial.date, currentDateTime: "2027-05-25T12:00:00+07:00", timeZone: "Asia/Bangkok",
  });
  expect(defaultGamesDate(current, current.seasonId)).toBe(initial.date);
  expect(getDateStrip(initial.date, current)).toEqual([
    "2027-05-22", "2027-05-23", "2027-05-24", "2027-05-25", "2027-05-26", "2027-05-27", "2027-05-28",
  ]);
  expect(await getGamesForDate(initial)).toMatchObject({ games: [], previous: "2027-05-23", next: "2027-05-28" });
});

it.each([["ALL", 5], ["APL", 2], ["ACL", 2], ["INT", 1]] as const)(
  "finds %s fixtures on a mixed regular-season day", async (competition, count) => {
    expect((await getGamesForDate({ ...initial, date: "2027-05-01", competition })).games).toHaveLength(count);
  },
);

it("groups by venue day, orders in UTC with ID fallback and shows local times", async () => {
  const { games } = await getGamesForDate({ ...initial, date: "2027-05-02" });
  expect(games.map((game) => game.tipoffAtUtc)).toEqual(["2027-05-02T11:00:00Z", "2027-05-02T12:00:00Z", "2027-05-02T12:30:00Z"]);
  expect(games.map((g) => formatTipoff(g.tipoffAtUtc, "en", g.venueTimeZone))).toEqual(["19:00", "19:00", "19:00"]);
  const tied = await getGamesForDate({ ...initial, date: "2027-04-30" });
  expect(tied.games.map((g) => g.gameId)).toEqual(["APBA-2027-R10-G05", "APBA-2027-R10-G08"]);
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

it("uses actual last games for historical defaults and respects reserved season bounds", async () => {
  expect(shiftDate("2026-12-28", 7)).toBe("2027-01-04");
  for (const season of await getSeasons()) {
    const { seasonId, startDate, endDate } = season;
    expect(boundDate(shiftDate(startDate, -7), season)).toBe(startDate);
    expect(boundDate(shiftDate(endDate, 7), season)).toBe(endDate);
    expect(getDateStrip(startDate, season)[0]).toBe(startDate);
    expect(getDateStrip(endDate, season).at(-1)).toBe(endDate);
    const games = await getGames({ seasonId, phase: "regular-season" });
    expect(games).toHaveLength(season.gamesScheduled);
    for (const category of ["APL", "ACL", "INT"]) {
      expect(games.filter((game) => game.category === category)).toHaveLength(category === "INT" ? 200 : 90);
    }
    expect(defaultGamesDate(season, initial.seasonId, "all-star")).toBe(season.allStarDate);
    if (season.status === "completed") {
      expect(defaultGamesDate(season, initial.seasonId)).toBe((await getGames({ seasonId })).at(-1)?.localDate);
      expect(defaultGamesDate(season, initial.seasonId, "regular-season")).toBe(games.at(-1)?.localDate);
      expect(games.every((game) => game.status === "final")).toBe(true);
    }
  }
});
