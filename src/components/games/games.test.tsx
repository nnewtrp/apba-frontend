import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { GamesContent } from "./games-content";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

async function show(query: Record<string, string> = {}, locale: "en" | "th" = "en") {
  render(await GamesContent({ searchParams: Promise.resolve(query), locale }));
}

it("opens on the simulation date with seven days, five scheduled matchups and no scores", async () => {
  await show();
  expect(screen.getByRole("heading", { name: "Sunday, 20 December 2026" })).toBeVisible();
  expect(screen.getByText("ICT (UTC+7)")).toBeVisible();
  const season = screen.getByRole("combobox", { name: "Season" });
  expect(within(season).getAllByRole("option").map((item) => item.textContent)).toEqual(["2026–27", "2025–26", "2024–25"]);
  expect(within(screen.getByRole("combobox", { name: "Team" })).getAllByRole("option")).toHaveLength(21);
  const strip = within(screen.getByRole("region", { name: "Select date" }));
  expect(strip.getAllByRole("button", { name: /day, \d+ December/ })).toHaveLength(7);
  expect(strip.getAllByRole("button", { name: /Games available/ })).toHaveLength(3);
  expect(strip.getByRole("button", { pressed: true })).toHaveAttribute("aria-current", "date");
  const cards = screen.getAllByRole("article");
  expect(cards).toHaveLength(5);
  expect(cards.map((card) => card.querySelector("time")?.textContent)).toEqual(["15:00", "16:00", "17:30", "17:30", "19:30"]);
  for (const card of cards) {
    expect(within(card).getByText("Scheduled")).toBeVisible();
    expect(within(card).getByText("Round 25")).toBeVisible();
    expect(within(card).queryByText("0")).not.toBeInTheDocument();
    expect(within(card).getAllByRole("link")).toHaveLength(2);
  }
  const links = within(cards[0]).getAllByRole("link");
  expect(links[0]).toHaveAttribute("href", "/teams/davao-phoenix");
  expect(links[1]).toHaveAttribute("href", "/teams/bangkok-emeralds");
  expect(links[0].querySelector("img")?.getAttribute("src")).toContain("/minimal/original/");
  expect(cards[0]).toHaveTextContent("IMPACT Arena");
});

it("changes filters without moving the date and preserves the team and competition on season changes", async () => {
  await show({ team: "davao-phoenix", competition: "ACL" });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Interleague" }));
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2026-27&date=2026-12-20&competition=INT&team=davao-phoenix", { scroll: false });
  fireEvent.change(screen.getByRole("combobox", { name: "Season" }), { target: { value: "2024-25" } });
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2024-25&date=2025-02-16&competition=ACL&team=davao-phoenix", { scroll: false });
});

it("starts completed seasons on their last date and returns to the mock season with Today", async () => {
  await show({ season: "2025-26" });
  expect(screen.getByRole("heading")).toHaveTextContent("16 February 2026");
  expect(screen.getByRole("button", { name: "Next seven days" })).toBeDisabled();
  expect(screen.getAllByRole("article")).toHaveLength(5);
  expect(screen.queryByText("Tip-off")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2026-27&date=2026-12-20&competition=ALL", { scroll: false });
});

it.each([
  ["2024-25", "2024-09-06", "cebu-voyagers", "Cebu Voyagers", "101", "94", "FINAL / OT"],
  ["2025-26", "2025-12-03", "phnom-penh-naga", "Phnom Penh Naga", "117", "121", "FINAL / 2OT"],
])("shows the approved overtime result for %s", async (season, date, team, winner, away, home, status) => {
  await show({ season, date, team });
  const card = screen.getByRole("article");
  expect(within(card).getByText(status)).toBeVisible();
  expect(within(card).getByRole("link", { name: winner })).toHaveClass("font-bold");
  expect([...card.querySelectorAll(".game-score")].map((score) => score.textContent)).toEqual([away, home]);
  expect(card.querySelector("time")).toBeNull();
});

it("offers the adjacent matching game dates and a clear action on a filtered empty day", async () => {
  await show({ date: "2026-12-19", competition: "ACL" });
  expect(screen.getByRole("status")).toHaveTextContent("No games scheduled for this date.");
  for (const name of ["Previous game date", "Next game date"]) {
    expect(screen.getByRole("link", { name }).getAttribute("href")).toContain("competition=ACL");
  }
  expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/games?season=2026-27&date=2026-12-19&competition=ALL");
});

it("localizes calendar and game text while preserving official team names", async () => {
  await show({ competition: "INT" }, "th");
  expect(screen.getByRole("heading")).toHaveTextContent("ธันวาคม");
  expect(screen.getByRole("article")).toHaveTextContent("กำหนดแข่งขัน");
  expect(screen.getByRole("link", { name: "Jakarta Capitals" })).toBeVisible();
});
