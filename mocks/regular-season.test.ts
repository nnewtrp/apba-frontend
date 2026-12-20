/** @jest-environment node */
import { isGame, isSeason, isTeamStanding, readMetadata, readRows } from "@/schemas/regular-season";
import type { FinalGame, TeamStanding } from "@/types/regular-season";
import fixtures from "./data/games.json";
import config from "./data/seasons.json";
import rankings from "./data/standings.json";
import reference from "./data/team-reference.json";
import details from "./team-details.json";
import teams from "./teams.json";

const seasons = readRows("seasons", config.seasons, isSeason);
const games = readRows("games", fixtures.games, isGame);
const standings = readRows("standings", rankings.standings, isTeamStanding);
const master = new Map(teams.map((team) => [team.slug, team]));
const venues = new Map(reference.teams.map((team) => [team.teamId, team]));
const conferences = ["APL", "ACL"] as const;

it("uses one v1.1 snapshot with the approved seasons, games and standings", () => {
  for (const source of [fixtures, config, rankings]) {
    expect(readMetadata(source)).toEqual({
      schemaVersion: "1.0", dataVersion: "1.1", isMockData: true, generatedAsOf: "2026-12-19T03:00:00+07:00",
    });
  }
  expect(config.currentSeasonId).toBe("2026-27");
  expect(seasons.map((season) => season.seasonId).sort()).toEqual(["2024-25", "2025-26", "2026-27"]);
  expect(games).toHaveLength(1140);
  expect(new Set(games.map((game) => game.gameId)).size).toBe(1140);
  expect(standings).toHaveLength(60);
});

it("matches all team identities, conference assignments and home venues to the master", () => {
  expect(teams).toHaveLength(20);
  expect(master.size).toBe(20);
  expect(reference.teams).toHaveLength(20);
  for (const code of conferences) {
    expect(teams.filter((team) => team.conference.toUpperCase() === code)).toHaveLength(10);
  }
  for (const team of teams) {
    const detail = details.find((item) => item.slug === team.slug);
    expect(venues.get(team.slug)).toMatchObject({
      name: team.name, conference: team.conference.toUpperCase(), country: detail?.country,
      homeArena: detail?.arena.name, arenaLocation: detail?.arena.location,
    });
  }
});

describe.each(seasons)("$seasonId regular season", (season) => {
  const current = season.seasonId === config.currentSeasonId;
  const seasonGames = games.filter((game) => game.seasonId === season.seasonId)
    .sort((a, b) => Date.parse(a.tipoffAtUtc) - Date.parse(b.tipoffAtUtc));
  const rows = standings.filter((row) => row.seasonId === season.seasonId);

  it("matches the snapshot cutoff, season totals, rounds and venue assignments", () => {
    expect(season).toMatchObject({
      isCurrent: current, status: current ? "in-progress" : "completed", teamCount: 20, conferenceCount: 2,
      roundsScheduled: 38, roundsCompleted: current ? 24 : 38, gamesPerTeam: 38,
      gamesScheduled: 380, gamesCompleted: current ? 240 : 380, gamesRemaining: current ? 140 : 0,
    });
    expect(seasonGames).toHaveLength(380);
    expect(seasonGames.filter((game) => game.status === "final")).toHaveLength(season.gamesCompleted);
    expect(seasonGames.filter((game) => game.status === "scheduled")).toHaveLength(season.gamesRemaining);
    for (const game of seasonGames) {
      const home = master.get(game.homeTeamId);
      const away = master.get(game.awayTeamId);
      const venue = venues.get(game.homeTeamId);
      expect(game).toMatchObject({
        category: home?.conference === away?.conference ? home?.conference.toUpperCase() : "INT",
        venue: venue?.homeArena, venueTimeZone: venue?.timeZone,
        status: game.round <= season.roundsCompleted ? "final" : "scheduled",
      });
      const cutoff = Date.parse(config.generatedAsOf);
      if (game.status === "final") expect(Date.parse(game.completedAt)).toBeLessThanOrEqual(cutoff);
      else expect(Date.parse(game.tipoffAtUtc)).toBeGreaterThan(cutoff);
    }
  });

  it("has one row per team, separate ranks 1–10 and balanced league totals", () => {
    expect(rows).toHaveLength(20);
    expect(rows.map((row) => row.teamId).sort()).toEqual([...master.keys()].sort());
    for (const code of conferences) {
      const ranks = rows.filter((row) => row.conference === code).map((row) => row.rank);
      expect(ranks.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    const total = (key: "wins" | "losses" | "pointsFor" | "pointsAgainst") =>
      rows.reduce((sum, row) => sum + row[key], 0);
    expect(total("wins")).toBe(total("losses"));
    expect(total("wins")).toBe(season.gamesCompleted);
    expect(total("pointsFor")).toBe(total("pointsAgainst"));
  });

  it.each(rows)("$teamId plays every opponent home and away and counts only finals", (row: TeamStanding) => {
    const { teamId } = row;
    expect(row.conference).toBe(master.get(teamId)?.conference.toUpperCase());
    const teamGames = seasonGames.filter((game) => game.homeTeamId === teamId || game.awayTeamId === teamId);
    const opponents = [...master.keys()].filter((slug) => slug !== teamId).sort();
    expect(teamGames).toHaveLength(38);
    expect(teamGames.map((game) => game.round).sort((a, b) => a - b)).toEqual(Array.from({ length: 38 }, (_, i) => i + 1));
    expect(teamGames.filter((g) => g.homeTeamId === teamId).map((g) => g.awayTeamId).sort()).toEqual(opponents);
    expect(teamGames.filter((g) => g.awayTeamId === teamId).map((g) => g.homeTeamId).sort()).toEqual(opponents);
    expect(teamGames.filter((g) => g.category === row.conference)).toHaveLength(18);
    expect(teamGames.filter((g) => g.category === "INT")).toHaveLength(20);

    const finals = teamGames.filter((game) => game.status === "final");
    const won = (game: FinalGame) => game.winnerTeamId === teamId;
    function record(subset: FinalGame[]) {
      const wins = subset.filter(won).length;
      return { wins, losses: subset.length - wins };
    }
    const points = (home: boolean) => finals.reduce((sum, game) =>
      sum + ((game.homeTeamId === teamId) === home ? game.homeScore : game.awayScore), 0);
    const last = finals.at(-1)!;
    let count = 0;
    for (let index = finals.length - 1; index >= 0 && won(finals[index]) === won(last); index--) count++;
    const leader = rows.find((item) => item.conference === row.conference && item.rank === 1)!;
    expect(row).toMatchObject({
      ...record(finals), gamesPlayed: finals.length, gamesRemaining: teamGames.length - finals.length,
      winPercentage: row.wins / finals.length,
      gamesBehind: (leader.wins - row.wins + row.losses - leader.losses) / 2,
      homeRecord: record(finals.filter((g) => g.homeTeamId === teamId)),
      awayRecord: record(finals.filter((g) => g.awayTeamId === teamId)),
      conferenceRecord: record(finals.filter((g) => g.category === row.conference)),
      interconferenceRecord: record(finals.filter((g) => g.category === "INT")),
      pointsFor: points(true), pointsAgainst: points(false), pointDifferential: points(true) - points(false),
      lastTen: record(finals.slice(-10)), streak: { type: won(last) ? "win" : "loss", count },
      recentResults: finals.slice(-10).map((g) => ({ gameId: g.gameId, result: won(g) ? "W" : "L" })),
      lastGameId: last.gameId, nextGameId: teamGames.find((g) => g.status === "scheduled")?.gameId ?? null,
    });
    expect(row.wins + row.losses).toBe(row.gamesPlayed);
    expect(row.pointsPerGame).toBeCloseTo(row.pointsFor / finals.length, 3);
    expect(row.opponentPointsPerGame).toBeCloseTo(row.pointsAgainst / finals.length, 3);
    expect(row.pointDifferentialPerGame).toBeCloseTo(row.pointDifferential / finals.length, 3);
  });
});

it.each([
  ["jakarta-garuda", "2024-25", 32, 6],
  ["da-nang-waves", "2025-26", 19, 19],
  ["chiang-mai-highlanders", "2025-26", 19, 19],
  ["manila-lakans", "2026-27", 18, 6],
  ["manila-bayhawks", "2026-27", 19, 5],
  ["penang-straitsmen", "2026-27", 12, 12],
])("preserves the v1.1 record for %s in %s", (teamId, seasonId, wins, losses) => {
  expect(standings).toContainEqual(expect.objectContaining({ teamId, seasonId, wins, losses }));
});
