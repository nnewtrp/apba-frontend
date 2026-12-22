/** @jest-environment node */
import { GET } from "@/app/api/games/route";
import { isGame } from "@/schemas/regular-season";
import { getGameById, getGames, getLatestTeamGame, getPlayoffSeries, getTeamGames } from "@/services/game-service";
import { getSeasonById, getSeasons, hasPublishedPlayoffs } from "@/services/season-service";
import { getTeamStanding } from "@/services/standings-service";
import type { TeamId } from "@/types/team";
import snapshot from "../../mocks/data/games.json";
import legacy from "../../mocks/data/legacy-game-id-map.json";
import config from "../../mocks/data/mock-config.json";
import playoffs from "../../mocks/data/playoffs.json";

it("publishes exactly the supplied games, without draft or unused slots in lists or detail lookups", async () => {
  const seasons = await getSeasons();
  const games = (await Promise.all(seasons.map(({ seasonId }) => getGames({ seasonId })))).flat();
  expect(games).toHaveLength(1600);
  expect(games.filter((game) => game.phase === "regular-season")).toHaveLength(1520);
  expect(games.filter((game) => game.phase === "all-star")).toHaveLength(4);
  expect(games.filter((game) => game.phase === "playoffs")).toHaveLength(76);
  const byId = new Map(games.map((game) => [game.gameId, game]));
  expect(snapshot.games.map((game) => byId.get(game.gameId))).toEqual(snapshot.games);
  expect(playoffs.series.filter((s) => s.status === "completed")).toHaveLength(33);
  expect(playoffs.series.filter((s) => s.status === "planning" && s.seasonId === "2027")).toHaveLength(11);
  expect(playoffs.plannedGameSlots).toHaveLength(31);
  expect(playoffs.notRequiredSlots).toHaveLength(17);
  const slots = [...playoffs.plannedGameSlots.map((s) => s.plannedSlotId), ...playoffs.notRequiredSlots.map((s) => s.slotId)];
  for (const id of slots) {
    expect(byId.has(id)).toBe(false);
    await expect(getGameById(id)).rejects.toMatchObject({ status: 404 });
  }
});

it("resolves all legacy IDs and returns canonical game and season records", async () => {
  for (const [oldId, id] of Object.entries(config.seasonIdAliases)) {
    expect(await getSeasonById(oldId)).toEqual(await getSeasonById(id));
  }
  const aliases = Object.entries(legacy.gameIdAliases);
  expect(aliases).toHaveLength(1140);
  expect(await Promise.all(aliases.map(async ([id]) => (await getGameById(id)).gameId))).toEqual(aliases.map(([, id]) => id));
});

it("never promotes planning data or infers a champion for 2027", async () => {
  const seasonId = "2027";
  const season = await getSeasonById(seasonId);
  expect(hasPublishedPlayoffs(season)).toBe(false);
  expect(season).toMatchObject({
    playoffStatus: "planning", statusScope: "regular-season", championTeamId: null,
    conferenceChampions: { APL: null, ACL: null },
  });
  expect(await getPlayoffSeries(seasonId)).toEqual([]);
  expect(await getGames({ seasonId, phase: "playoffs" })).toEqual([]);
});

it.each<[string, TeamId]>([
  ["2024", "manila-bayhawks"],
  ["2025", "jakarta-garuda"],
  ["2026", "bangkok-guardians"],
])("matches the completed series and championship progression for %s", async (seasonId, champion) => {
  const season = await getSeasonById(seasonId);
  const series = await getPlayoffSeries(seasonId);
  expect(hasPublishedPlayoffs(season)).toBe(true);
  expect(series).toHaveLength(11);
  const stages = (stage: string) => series.filter((s) => s.stage === stage);
  expect(stages("wildcard")).toHaveLength(4);
  expect(stages("conference-semifinal")).toHaveLength(4);
  expect(stages("conference-final")).toHaveLength(2);
  expect(stages("apba-final")).toHaveLength(1);
  for (const record of series) {
    const games = await Promise.all(record.gameIds!.map(getGameById));
    expect(games).toHaveLength(record.gamesPlayed!);
    expect(games.length + record.notRequiredSlotIds!.length).toBe(record.bestOf);
    for (const game of games) {
      expect(game).toMatchObject({
        seriesId: record.seriesId, playoffStage: record.stage, playoffStageLabel: record.label,
        phase: "playoffs", status: "final", countsTowardStandings: false,
      });
      expect([game.homeTeamId, game.awayTeamId].sort()).toEqual([record.higherSeedTeamId, record.lowerSeedTeamId].sort());
      expect(isGame({ ...game, winnerTeamId: null })).toBe(false);
    }
    expect(games.filter((g) => g.winnerTeamId === record.winnerTeamId)).toHaveLength(Math.floor(record.bestOf / 2) + 1);
    expect(games.at(-1)?.winnerTeamId).toBe(record.winnerTeamId);
  }
  for (const conference of ["APL", "ACL"] as const) {
    const final = stages("conference-final").find((s) => s.conference === conference)!;
    const winners = stages("conference-semifinal").filter((s) => s.conference === conference).map((s) => s.winnerTeamId);
    expect(winners.sort()).toEqual([final.higherSeedTeamId, final.lowerSeedTeamId].sort());
    expect(season.conferenceChampions[conference]).toBe(final.winnerTeamId);
  }
  expect(season).toMatchObject({
    statusScope: "regular-season-and-postseason", regularSeasonStatus: "completed", playoffStatus: "completed",
    championTeamId: champion,
  });
  expect(stages("apba-final")[0]).toMatchObject({ label: "APBA ASEAN Final", winnerTeamId: champion });
  const row = await getTeamStanding(champion, seasonId);
  expect(await getTeamGames(champion, seasonId)).toHaveLength(38);
  expect((await getLatestTeamGame(champion, seasonId))?.gameId).toBe(row.lastGameId);
});

it("returns the 2026 sweep through the legacy season alias", async () => {
  const season = await getSeasonById("2026");
  expect(season).toMatchObject({
    playoffEndDate: "2026-11-22", playoffCompletedDate: "2026-11-15",
    conferenceChampions: { APL: "bangkok-guardians", ACL: "manila-bayhawks" },
  });
  expect((await getPlayoffSeries("2026")).find((s) => s.stage === "apba-final")).toMatchObject({
    label: "APBA ASEAN Final", winnerTeamId: season.championTeamId, higherSeedWins: 0, lowerSeedWins: 3,
  });
  const response = await GET(new Request("http://localhost/api/games?seasonId=2026-27&phase=playoffs&category=APBA"));
  const { games } = await response.json();
  expect(games).toHaveLength(3);
  expect(games[2]).toMatchObject({ homeScore: 89, awayScore: 83, completedAt: season.seasonCompletedAt });
});
