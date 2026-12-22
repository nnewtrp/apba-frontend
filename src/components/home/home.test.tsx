import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "@/app/page";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import { getTeamRoster } from "@/services/roster-service";
import { getCurrentSeason } from "@/services/season-service";
import { getTopTeams } from "@/services/standings-service";
import { getTeams } from "@/services/team-service";
import { formatTipoff, formatVenueZone } from "@/utils/games";
import { formatWinPercentage } from "@/utils/standings";
import { getHomeData, selectHomeGames } from "./home-data";
import { HomeLatestNews } from "./latest-news";
import { HomePlayerLeaders } from "./player-leaders";
import { HomeSeasonalBanner } from "./seasonal-banner";

const clock: { currentDateTime: string; currentDate: string } = APBA_MOCK_CLOCK;

beforeAll(() => {
  window.ResizeObserver = jest.fn(() => ({ observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() }));
});
afterEach(() => jest.restoreAllMocks());

it("switches from chronological games to the latest finals and nearest venue-local tip-offs", async () => {
  const user = userEvent.setup();
  const { gameCenter, teamById } = await getHomeData();
  render(await Home());
  const games = () => within(screen.getByRole("list", { name: "Games" })).getAllByRole("link");
  expect(screen.getByRole("button", { name: "All Games" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Previous games" })).toBeDisabled();
  const times = gameCenter.all.map((game) => Date.parse(game.tipoffAtUtc));
  expect(times).toEqual([...times].sort((a, b) => a - b));
  expect(games()[0]).toHaveTextContent("FINAL");
  expect(games().some((link) => link.textContent?.includes("Scheduled"))).toBe(true);

  await user.click(screen.getByRole("button", { name: "Results" }));
  const final = gameCenter.results[0];
  expect(games().every((link) => link.textContent?.includes("FINAL"))).toBe(true);
  expect([...games()[0].querySelectorAll(".game-score")].map((el) => Number(el.textContent)))
    .toEqual([final.awayScore, final.homeScore]);
  expect(games()[0]).toHaveAttribute("href", expect.stringContaining(`date=${final.localDate}`));

  screen.getByRole("button", { name: "Upcoming" }).focus();
  await user.keyboard("{Enter}");
  const next = gameCenter.upcoming[0];
  expect(games().every((link) => link.textContent?.includes("Scheduled"))).toBe(true);
  expect(games()[0]).toHaveTextContent(formatTipoff(next.tipoffAtUtc, "en", next.venueTimeZone));
  expect(games()[0]).toHaveTextContent(formatVenueZone(next.tipoffAtUtc, "en", next.venueTimeZone)!);
  if (next.phase === "regular-season") {
    const logos = [...games()[0].querySelectorAll("img")];
    expect(logos.map((logo) => logo.getAttribute("src"))).toEqual(
      [next.awayTeamId, next.homeTeamId].map((id) => teamById.get(id)!.logos.minimal.src),
    );
  }
});

it("excludes uncompleted results and past scheduled tip-offs at the mock clock boundary", async () => {
  const { results, upcoming } = (await getHomeData()).gameCenter;
  const final = results[0];
  const next = upcoming[0];
  const time = jest.replaceProperty(clock, "currentDateTime", final.completedAt);
  expect(selectHomeGames([final]).all).toEqual([final]);
  time.replaceValue(new Date(Date.parse(final.completedAt) - 1).toISOString());
  expect(selectHomeGames([final]).all).toEqual([]);
  time.replaceValue(next.tipoffAtUtc);
  expect(selectHomeGames([next]).all).toEqual([next]);
  time.replaceValue(new Date(Date.parse(next.tipoffAtUtc) + 1).toISOString());
  expect(selectHomeGames([next]).all).toEqual([]);
});

it("uses official conference ranks, qualification zones and team links, without empty previews", async () => {
  const season = await getCurrentSeason();
  const teams = await getTeams();
  render(await Home());
  expect(screen.getByRole("region", { name: "Standings" })).toHaveTextContent(season.label);
  for (const code of ["APL", "ACL"] as const) {
    const table = screen.getByRole("table", { name: `${code} Conference` });
    const rows = table.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(6);
    (await getTopTeams(code, 6, season.seasonId)).forEach((standing, index) => {
      const row = rows[index];
      expect(row.querySelector("[data-position]")).toHaveAttribute("data-position", standing.qualification.zone);
      expect(row.querySelector("a")).toHaveAttribute("href", `/teams/${standing.teamId}`);
      expect([...row.children].slice(2).map((cell) => cell.textContent)).toEqual([
        String(standing.wins), String(standing.losses), formatWinPercentage(standing.winPercentage),
      ]);
    });
    const directory = within(screen.getByRole("list", { name: `${code} teams` }));
    expect(directory.getAllByRole("link")).toHaveLength(10);
    for (const team of teams.filter((item) => item.conference.toUpperCase() === code)) {
      const link = directory.getByRole("link", { name: team.name });
      expect(link).toHaveAttribute("href", `/teams/${team.slug}`);
      expect(link).toHaveTextContent(team.nickname);
      expect(link.querySelector("img")).toHaveAttribute("src", team.logos.minimal.src);
    }
  }
  expect(screen.queryByRole("heading", { name: /Latest News|Player Leaders|All-Star Game/ })).toBeNull();
});

it("respects publication and season cutoffs when optional sources are supplied", async () => {
  const { seasonId } = await getCurrentSeason();
  const [first, second] = getTeamRoster((await getTeams())[0].slug);
  const now = Date.parse(clock.currentDateTime);
  const { articles, leaders } = await getHomeData({
    publishedNews: [-1, 0, 1].map((offset) => ({
      headline: String(offset), href: `/news?id=${offset}`, category: "", teamSlugs: [],
      publishedAt: new Date(now + offset).toISOString(), featured: offset !== 0,
    })),
    playerStats: [
      { seasonId, playerId: first.playerId, gamesPlayed: 1, PPG: 1, RPG: 2, APG: 3 },
      { seasonId, playerId: second.playerId, gamesPlayed: 1, PPG: 3, RPG: 1, APG: NaN },
      { seasonId: "other", playerId: first.playerId, gamesPlayed: 1, PPG: 5, RPG: 5, APG: 5 },
    ],
  });
  expect(articles.map((article) => article.headline)).toEqual(["-1", "0"]);
  expect(leaders.map(({ category, player }) => [category, player.playerId])).toEqual([
    ["PPG", second.playerId], ["RPG", first.playerId], ["APG", first.playerId],
  ]);
  render(<><HomeLatestNews articles={articles} /><HomePlayerLeaders leaders={leaders} /></>);
  expect(screen.getByRole("link", { name: "View All News" })).toHaveAttribute("href", "/news");
  expect(screen.getByRole("link", { name: "View All Stats" })).toHaveAttribute("href", "/stats");
});

it("links the event banner to the published All-Star schedule only on game day", async () => {
  const [game] = await getGames({ phase: "all-star" });
  jest.replaceProperty(clock, "currentDate", game.localDate);
  const time = jest.replaceProperty(clock, "currentDateTime", game.tipoffAtUtc);
  const { event } = await getHomeData();
  render(<HomeSeasonalBanner event={event} />);
  expect(screen.getByRole("link")).toHaveAttribute("href", expect.stringContaining(`date=${game.localDate}`));
  time.replaceValue(new Date(Date.parse(game.tipoffAtUtc) + 1).toISOString());
  expect((await getHomeData()).event).toBeUndefined();
});
