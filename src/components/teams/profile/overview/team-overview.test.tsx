import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import TeamOverviewPage from "@/app/teams/[slug]/page";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames, getTeamGames } from "@/services/game-service";
import { getGamesForDate } from "@/services/games-calendar-service";
import { getCurrentSeason } from "@/services/season-service";
import { getTeamStanding } from "@/services/standings-service";
import { getTeamOverviewBySlug } from "@/services/team-overview-service";
import { getTeams } from "@/services/team-service";
import type { TeamId } from "@/types/team";
import { formatTipoff } from "@/utils/games";
import { formatWinPercentage, getPlayoffPosition } from "@/utils/standings";
import { TeamOverview } from "./team-overview";

jest.mock("@/services/game-service", () => {
  const games = jest.requireActual("@/services/game-service");
  return { ...games, getTeamGames: jest.fn(games.getTeamGames) };
});

const slug = "bangkok-emeralds";
const clock: { currentDateTime: string } = APBA_MOCK_CLOCK;

afterEach(() => jest.restoreAllMocks());

async function scheduleGame(link: HTMLAnchorElement, teamId: TeamId, seasonId: string) {
  const { pathname, searchParams } = new URL(link.href);
  expect(pathname).toBe("/games");
  expect(searchParams.get("team")).toBe(teamId);
  expect(searchParams.get("season")).toBe(seasonId);
  expect(searchParams.get("competition")).toBe("ALL");
  const date = searchParams.get("date")!;
  return (await getGamesForDate({ teamId, seasonId, date, competition: "ALL" })).games;
}

it("matches conference standings, scheduled matchups and the five latest team scores for all 20 teams", async () => {
  const { seasonId } = await getCurrentSeason();
  const games = await getGames({ seasonId, phase: "regular-season" });
  const teams = await getTeams();
  const now = Date.parse(clock.currentDateTime);
  expect(teams).toHaveLength(20);
  for (const team of teams) {
    const data = (await getTeamOverviewBySlug(team.slug))!;
    const standing = await getTeamStanding(team.slug, seasonId);
    expect(data.performance?.standing).toEqual(standing);
    const { container, unmount } = render(<TeamOverview {...data} />);
    const cards = container.querySelectorAll("dl")[0];
    expect([...cards.querySelectorAll("dt")].map((el) => el.textContent)).toEqual([
      "Wins", "Losses", "Win percentage", `${standing.conference} Rank`,
    ]);
    const [wins, losses, pct, rank] = cards.querySelectorAll("dd");
    expect(wins.textContent).toBe(String(standing.wins));
    expect(losses.textContent).toBe(String(standing.losses));
    expect(pct.textContent).toBe(formatWinPercentage(standing.winPercentage));
    const suffix = ["th", "st", "nd", "rd"][standing.rank] ?? "th";
    expect(rank).toHaveTextContent(`${standing.rank}${suffix}`);
    const position = getPlayoffPosition(standing.rank);
    const marker = cards.querySelector("[data-position]");
    if (position === "outside") expect(marker).toBeNull();
    else {
      expect(marker).toHaveAttribute("data-theme", team.conference);
      expect(marker).toHaveAttribute("data-position", position);
    }

    const fixtures = games.filter((game) => [game.awayTeamId, game.homeTeamId].includes(team.slug));
    const next = fixtures.find((game) => game.status === "scheduled" && Date.parse(game.tipoffAtUtc) >= now)!;
    const matchup = container.querySelector('section[aria-labelledby="next-game"]')!;
    expect(data.performance?.nextGame?.gameId).toBe(next.gameId);
    expect(matchup).toHaveTextContent(next.venue);
    expect(matchup).toHaveTextContent(next.homeTeamId === team.slug ? "Home" : "Away");
    expect(matchup).toHaveTextContent(formatTipoff(next.tipoffAtUtc, "en", next.venueTimeZone));
    expect(matchup.querySelector("[data-theme]")).toHaveAttribute("data-theme", next.category === "INT" ? "apba" : next.category.toLowerCase());
    const [schedule, away, home] = matchup.querySelectorAll("a");
    expect(await scheduleGame(schedule, team.slug, seasonId)).toContainEqual(next);
    for (const [index, id] of [next.awayTeamId, next.homeTeamId].entries()) {
      const participant = teams.find((entry) => entry.slug === id)!;
      const link = [away, home][index];
      expect(link).toHaveAttribute("href", `/teams/${id}`);
      expect(link).toHaveTextContent(participant.name);
      expect(link.querySelector("img")).toHaveAttribute("src", participant.logos.minimal.src);
    }

    const finals = fixtures.filter((game) => game.status === "final")
      .filter((game) => Date.parse(game.completedAt) <= now)
      .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)).slice(0, 5);
    const rows = container.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(5);
    expect(await scheduleGame(screen.getByText<HTMLAnchorElement>("Full schedule"), team.slug, seasonId)).toContainEqual(finals[0]);
    finals.forEach((game, index) => {
      const row = rows[index];
      const isHome = game.homeTeamId === team.slug;
      const opponent = teams.find((item) => item.slug === (isHome ? game.awayTeamId : game.homeTeamId))!;
      const scores = [game.homeScore, game.awayScore];
      const won = game.winnerTeamId === team.slug;
      expect(row.querySelector("time")).toHaveAttribute("datetime", game.tipoffAtUtc);
      expect(row.querySelector("a")).toHaveAttribute("href", `/teams/${opponent.slug}`);
      expect(row.querySelector("a")).toHaveTextContent(opponent.name);
      expect(row.querySelector("img")).toHaveAttribute("src", opponent.logos.minimal.src);
      expect(row.children[2]).toHaveTextContent(isHome ? "H" : "A");
      expect(row.children[3].firstChild).toHaveClass(won ? "bg-status-success" : "bg-status-error");
      expect(row.children[3]).toHaveTextContent(won ? "W" : "L");
      expect(row.children[4]).toHaveTextContent((isHome ? scores : scores.reverse()).join("–"));
      expect(row.children[4].textContent?.includes("OT")).toBe(game.overtimePeriods > 0);
    });
    unmount();
  }
});

it("localizes the Bangkok reference record and matchup while retaining official team names", async () => {
  const data = (await getTeamOverviewBySlug(slug))!;
  render(<TeamOverview {...data} locale="th" />);
  const stats = within(screen.getByRole("region", { name: "ผลงานประจำฤดูกาล" }));
  for (const text of ["ชนะ", "8", "แพ้", "6", ".571", "อันดับในสาย ACL", "3"]) {
    expect(stats.getByText(text)).toBeVisible();
  }
  const next = screen.getByRole("region", { name: "เกมถัดไป" });
  expect(next).toHaveTextContent("ทีมเหย้า");
  expect(next).toHaveTextContent("30 พ.ค.");
  expect(next).toHaveTextContent("GMT+7");
  expect(next).toHaveTextContent("Johor Mariners");
  expect(screen.getByRole("table", { name: "ผลการแข่งขันล่าสุด" })).toHaveTextContent("115–91");
});

it("includes exact tip-off and completion instants and excludes games on the wrong side of the clock", async () => {
  const { nextGame, recentResults } = (await getTeamOverviewBySlug(slug))!.performance!;
  const latest = recentResults[0].game;
  const time = jest.replaceProperty(clock, "currentDateTime", latest.completedAt);
  const performance = async () => (await getTeamOverviewBySlug(slug))!.performance!;
  expect((await performance()).recentResults[0].game).toEqual(latest);
  time.replaceValue(new Date(Date.parse(latest.completedAt) - 1).toISOString());
  expect((await performance()).recentResults[0].game).toEqual(recentResults[1].game);
  time.replaceValue(nextGame!.tipoffAtUtc);
  expect((await performance()).nextGame).toEqual(nextGame);
  time.replaceValue(new Date(Date.parse(nextGame!.tipoffAtUtc) + 1).toISOString());
  expect((await performance()).nextGame?.gameId).not.toBe(nextGame!.gameId);
});

it("keeps loading, failed requests and successful empty schedules distinct", async () => {
  const page = TeamOverviewPage({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });
  const { rerender } = render(page.props.fallback);
  expect(screen.getByRole("status")).toHaveTextContent("Loading team overview");
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  jest.mocked(getTeamGames).mockRejectedValueOnce(new Error("Service unavailable"));
  const failed = (await getTeamOverviewBySlug(slug))!;
  rerender(<TeamOverview {...failed} />);
  expect(log).toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("Unable to load season performance and games.");
  expect(screen.queryByText("No upcoming games scheduled.")).not.toBeInTheDocument();
  expect(screen.queryByText("No completed games yet.")).not.toBeInTheDocument();
  jest.mocked(getTeamGames).mockResolvedValueOnce([]);
  const empty = (await getTeamOverviewBySlug(slug))!;
  rerender(<TeamOverview {...empty} />);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByText("No upcoming games scheduled.")).toBeVisible();
  expect(screen.getByText("No completed games yet.")).toBeVisible();
});
