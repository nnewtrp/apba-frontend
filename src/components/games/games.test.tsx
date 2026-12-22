import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { GamesContent } from "./games-content";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

async function show(query: Record<string, string> = {}, locale: "en" | "th" = "en") {
  render(await GamesContent({ searchParams: Promise.resolve(query), locale }));
}

it("defaults to the simulation date with four seasons and no invented Tuesday games", async () => {
  await show();
  expect(screen.getByRole("heading", { name: "Tuesday, 25 May 2027" })).toBeVisible();
  const season = screen.getByRole("combobox", { name: "Season" });
  expect(within(season).getAllByRole("option").map((item) => item.textContent)).toEqual(["2027", "2026", "2025", "2024"]);
  expect(within(screen.getByRole("combobox", { name: "Team" })).getAllByRole("option")).toHaveLength(21);
  const strip = within(screen.getByRole("region", { name: "Select date" }));
  expect(strip.getAllByRole("button", { name: /day, \d+ May/ })).toHaveLength(7);
  expect(strip.getAllByRole("button", { name: /Games available/ })).toHaveLength(3);
  expect(strip.getByRole("button", { pressed: true })).toHaveAttribute("aria-current", "date");
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Next game date" })).toHaveAttribute("href", "/games?season=2027&date=2027-05-28&competition=ALL");
});

it("renders venue-local scheduled tip-offs and preserves club links, logos and filters", async () => {
  await show({ date: "2027-05-28", team: "manila-bayhawks" });
  const card = screen.getByRole("article");
  expect(card).toHaveTextContent("Round 15");
  expect(card).toHaveTextContent("20:00");
  expect(card).toHaveTextContent("GMT+8");
  expect(card).toHaveTextContent("Unifi Arena");
  expect(card).not.toHaveTextContent("0–0");
  const links = within(card).getAllByRole("link");
  expect(links[0]).toHaveAttribute("href", "/teams/manila-bayhawks");
  expect(links[1]).toHaveAttribute("href", "/teams/kuala-lumpur-skyliners");
  expect(links[0].querySelector("img")?.getAttribute("src")).toContain("/minimal/original/");
  fireEvent.click(screen.getByRole("button", { name: "Interleague" }));
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2027&date=2027-05-28&competition=INT&team=manila-bayhawks", { scroll: false });
  fireEvent.change(screen.getByRole("combobox", { name: "Phase" }), { target: { value: "all-star" } });
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2027&date=2027-07-11&competition=ALL&phase=all-star", { scroll: false });
});

it("opens the 2026 alias on the actual deciding game and returns to the mock date", async () => {
  await show({ season: "2026-27" });
  expect(screen.getByRole("combobox", { name: "Season" })).toHaveValue("2026");
  expect(screen.getByRole("heading")).toHaveTextContent("15 November 2026");
  const card = screen.getByRole("article");
  expect(card).toHaveTextContent("APBA ASEAN Finals");
  expect(card).toHaveTextContent("Game 3");
  expect(card.querySelector("[data-theme]")).toHaveAttribute("data-theme", "apba");
  expect([...card.querySelectorAll(".game-score")].map((el) => el.textContent)).toEqual(["83", "89"]);
  expect(within(card).getByRole("link", { name: "Bangkok Guardians" })).toHaveClass("font-bold");
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(mockPush).toHaveBeenLastCalledWith("/games?season=2027&date=2027-05-25&competition=ALL", { scroll: false });
});

it.each([["2026-10-02", "Wildcards"], ["2026-10-09", "Semi-finals"], ["2026-10-22", "Finals"]])(
  "renders the supplied conference stage labels for %s", async (date, stage) => {
    await show({ season: "2026", phase: "playoffs", date });
    for (const code of ["APL", "ACL"]) {
      const badges = screen.getAllByText(`${code} ${stage}`);
      for (const badge of badges) expect(badge).toHaveAttribute("data-theme", code.toLowerCase());
    }
    expect(screen.queryByText(/Round/)).not.toBeInTheDocument();
  },
);

it("shows no playoff cards or adjacent dates for 2027", async () => {
  await show({ season: "2027", phase: "playoffs" });
  expect(screen.getByRole("status")).toHaveTextContent("No published playoff games");
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Clear filters" })).toBeVisible();
});

it.each(["2026", "2027"])("uses conference identities without club links for the %s All-Star game", async (season) => {
  await show({ season, phase: "all-star" });
  const card = screen.getByRole("article");
  expect(card).toHaveTextContent("ACL All-Stars");
  expect(card).toHaveTextContent("APL All-Stars");
  expect(card.querySelector("a")).toBeNull();
  expect([...card.querySelectorAll("img")].map((img) => img.getAttribute("src"))).toEqual([
    "/leagues/acl/compact/official/256.png", "/leagues/apl/compact/official/256.png",
  ]);
  if (season === "2027") {
    expect(card).toHaveTextContent("Scheduled");
    expect(card).toHaveTextContent("18:00");
    expect(card).toHaveTextContent("GMT+8");
    expect(card.querySelectorAll("span.game-score")).toHaveLength(0);
  } else {
    expect(card).toHaveTextContent("FINAL");
    expect(card).toHaveTextContent("119");
    expect(card).toHaveTextContent("122");
    expect(within(card).getByText("APL All-Stars")).toHaveClass("font-bold");
  }
});

it.each([
  ["2024", "2024-03-01", "johor-mariners", "Singapore Lions", "98", "95", "FINAL / OT"],
  ["2025", "2025-05-11", "phnom-penh-naga", "Phnom Penh Naga", "117", "121", "FINAL / 2OT"],
])("shows the approved overtime result for %s", async (season, date, team, winner, away, home, status) => {
  await show({ season, date, team });
  const card = screen.getByRole("article");
  expect(within(card).getByText(status)).toBeVisible();
  expect(within(card).getByRole("link", { name: winner })).toHaveClass("font-bold");
  expect([...card.querySelectorAll(".game-score")].map((score) => score.textContent)).toEqual([away, home]);
  expect(card.querySelector("time")).toBeNull();
});

it("offers adjacent dates and clears filters on an empty day", async () => {
  await show({ team: "davao-phoenix", competition: "ACL" });
  expect(screen.getByRole("status")).toHaveTextContent("No games scheduled for this date.");
  for (const name of ["Previous game date", "Next game date"]) {
    expect(screen.getByRole("link", { name }).getAttribute("href")).toContain("competition=ACL");
  }
  expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/games?season=2027&date=2027-05-25&competition=ALL");
});

it("localizes calendar and game text while preserving official team names", async () => {
  await show({ date: "2027-05-28", competition: "ACL" }, "th");
  expect(screen.getByRole("heading")).toHaveTextContent("พฤษภาคม");
  expect(screen.getByRole("article")).toHaveTextContent("กำหนดแข่งขัน");
  expect(screen.getByRole("link", { name: "Manila Bayhawks" })).toBeVisible();
});
