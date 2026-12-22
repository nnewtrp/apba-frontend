import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { TeamId } from "@/types/team";
import { TeamSchedule } from "./team-schedule";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

async function show(query: Record<string, string> = {}, slug: TeamId = "manila-lakans") {
  const { container } = render(await TeamSchedule({ slug, searchParams: Promise.resolve(query) }));
  return [...container.querySelectorAll<HTMLTableRowElement>("tbody tr")];
}

it("starts on the next fixture, groups by local month and links only the opponent", async () => {
  const rows = await show();
  expect(rows).toHaveLength(24);
  expect(screen.getByRole("combobox", { name: "Season" })).toHaveValue("2027");
  expect(screen.getByRole("combobox", { name: "Venue" })).toHaveValue("all");
  expect(screen.getByRole("button", { pressed: true })).toHaveTextContent("Upcoming");
  expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
    "May 2027", "June 2027", "July 2027", "August 2027", "September 2027",
  ]);
  expect(screen.getByRole("heading", { name: "May 2027" })).toHaveClass("bg-team-primary", "text-team-on-primary");
  expect(screen.getByText("Next Game").closest("tr")).toBe(rows[0]);
  const first = rows[0];
  expect(first).toHaveTextContent("Sat 29 May");
  expect(first).toHaveTextContent("@");
  expect(first).toHaveTextContent("Away");
  expect(first).toHaveTextContent("Setia SPICE Arena");
  expect(first).toHaveTextContent("Bayan Baru, Bayan Lepas, Penang");
  expect(first).toHaveTextContent("16:30");
  expect(first).toHaveTextContent("GMT+8");
  expect(first).not.toHaveTextContent("0–0");
  expect(within(first).getByRole("link")).toHaveAttribute("href", "/teams/penang-straitsmen");
  expect(first.querySelector("img")?.src).toContain("/minimal/original/");
  expect(screen.queryByText("Playoffs")).not.toBeInTheDocument();
  expect(screen.queryByText(/All-Star/)).not.toBeInTheDocument();
});

it("keeps the actual next game hidden when filtering it out and resets both filters on season changes", async () => {
  const rows = await show({ venue: "home" });
  expect(rows).toHaveLength(12);
  expect(screen.queryByText("Next Game")).not.toBeInTheDocument();
  expect(screen.queryByText("May 2027")).not.toBeInTheDocument();
  expect(rows[0]).toHaveTextContent("vs.");
  expect(rows[0]).toHaveTextContent("Yangon Golden Eagles");
  fireEvent.click(screen.getByRole("button", { name: "Results" }));
  expect(mockPush).toHaveBeenLastCalledWith("/teams/manila-lakans/schedule?season=2027&status=results&venue=home", { scroll: false });
  fireEvent.change(screen.getByRole("combobox", { name: "Season" }), { target: { value: "2026" } });
  expect(mockPush).toHaveBeenLastCalledWith("/teams/manila-lakans/schedule?season=2026&status=all&venue=all", { scroll: false });
});

it("shows away wins and losses with the club's score first and no scheduled fixtures", async () => {
  const rows = await show({ status: "results", venue: "away" });
  expect(rows).toHaveLength(7);
  for (const row of rows) {
    expect(row).toHaveTextContent("Away");
    expect(row).not.toHaveTextContent("GMT");
  }
  expect(within(rows[0]).getByText("L")).toHaveClass("bg-status-error");
  expect(rows[0]).toHaveTextContent("88–100");
  expect(within(rows[1]).getByText("W")).toHaveClass("bg-status-success");
  expect(rows[1]).toHaveTextContent("95–78");
  expect(within(rows[1]).getByText("INT").parentElement).toHaveAttribute("data-theme", "apba");
});

it("separates the historical series and retains their original numbering when filtered", async () => {
  const rows = await show({ season: "2026", venue: "home" }, "bangkok-guardians");
  expect(screen.getByRole("button", { pressed: true })).toHaveTextContent("All Games");
  expect(rows).toHaveLength(19 + 3);
  const playoffs = within(screen.getByRole("region", { name: "Playoffs" }));
  expect(playoffs.getByRole("link", { name: "View Playoff Bracket" })).toHaveAttribute("href", "/standings/playoffs?season=2026");
  expect(playoffs.getAllByRole("heading", { level: 3 }).map((item) => item.textContent)).toEqual([
    "APL Semi-finals", "APL Final", "APBA ASEAN Final",
  ]);
  expect(playoffs.getByRole("table", { name: "APL Semi-finals" })).toHaveTextContent("Game 2");
  const final = playoffs.getByRole("table", { name: "APBA ASEAN Final" });
  expect(final).toHaveTextContent("Game 3");
  expect(final).toHaveTextContent("89–83");
  expect(final.querySelector("[data-theme]")).toHaveAttribute("data-theme", "apba");
});

it("omits playoff content for a non-participant and preserves overtime results", async () => {
  const rows = await show({ season: "2026" }, "cebu-voyagers");
  expect(rows).toHaveLength(38);
  expect(screen.queryByText("Playoffs")).not.toBeInTheDocument();
  expect(screen.queryByText("View Playoff Bracket")).not.toBeInTheDocument();
  expect(rows.every((row) => row.querySelector("abbr[title='Win'], abbr[title='Loss']"))).toBe(true);
  expect(screen.getByText("OT").closest("tr")).toHaveTextContent("90–98");
});

it("shows a season-preserving reset link instead of empty groups", async () => {
  const rows = await show({ season: "2024", status: "upcoming", venue: "away" });
  expect(rows).toHaveLength(0);
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("No upcoming games.");
  expect(screen.getByRole("link", { name: "Reset Filters" })).toHaveAttribute("href", "/teams/manila-lakans/schedule?season=2024&status=all&venue=all");
  fireEvent.change(screen.getByRole("combobox", { name: "Season" }), { target: { value: "2027" } });
  expect(mockPush).toHaveBeenLastCalledWith("/teams/manila-lakans/schedule?season=2027&status=upcoming&venue=all", { scroll: false });
});
