import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import PlayersPage from "@/app/players/page";
import { getRosterAge } from "@/services/roster-service";
import roster from "../../../mocks/roster.json";
import teams from "../../../mocks/teams.json";

beforeEach(async () => {
  HTMLElement.prototype.scrollIntoView = jest.fn();
  render(await PlayersPage());
});

function rows() {
  return Array.from(screen.getByRole("table").querySelectorAll<HTMLTableRowElement>("tbody tr"));
}

function select(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("lists every roster player once in name order with the correct team, nationality and age", () => {
  const expected = [...roster.players].sort((a, b) =>
    a.fullName.localeCompare(b.fullName, "en", { sensitivity: "base" }),
  );
  expect(screen.getByLabelText("Team").children).toHaveLength(teams.length + 1);
  expect(screen.getByLabelText("Nationality").children).toHaveLength(26);
  expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

  for (let offset = 0; offset < expected.length; offset += 25) {
    if (offset) click("Next page");
    const visible = rows();
    expect(visible).toHaveLength(25);
    visible.forEach((row, index) => {
      const player = expected[offset + index];
      const team = teams.find(({ slug }) => slug === player.teamSlug);
      if (!team) throw new Error(`Missing team for ${player.playerId}`);
      const cells = row.querySelectorAll("td");
      expect(cells[1]).toHaveTextContent(player.fullName);
      expect(cells[2]).toHaveTextContent(team.name);
      expect(cells[2].querySelector("a")).toHaveAttribute("href", `/teams/${player.teamSlug}`);
      expect(cells[4]).toHaveTextContent(player.nationality);
      expect(cells[5]).toHaveTextContent(String(getRosterAge(player.dateOfBirth)));
    });
  }
  expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
});

it("combines accent-insensitive partial search with team, nationality and primary position", () => {
  click("Next page");
  select("Search players", "DO mInH");
  select("Team", "bangkok-guardians");
  select("Nationality", "VN");
  select("Position", "SF");
  expect(rows()).toHaveLength(1);
  expect(screen.getByText("Đỗ Minh Khôi")).toBeInTheDocument();
  select("Team", "bangkok-emeralds");
  expect(screen.queryByRole("table")).toBeNull();
  select("Team", "bangkok-guardians");
  select("Nationality", "TH");
  expect(screen.queryByRole("table")).toBeNull();
  select("Nationality", "VN");
  select("Position", "SG");
  expect(screen.getByText("No players match your search or filters.")).toBeInTheDocument();
  expect(screen.queryByRole("table")).toBeNull();
  click("Clear Filters");
  expect(screen.getByRole("status")).toHaveTextContent("Showing 1–25 of 300 players");
});

it("clears only the search term and keeps the chosen team", () => {
  select("Team", "bangkok-guardians");
  select("Search players", "khoi");
  click("Clear search");
  expect(screen.getByLabelText("Search players")).toHaveFocus();
  expect(screen.getByRole("status")).toHaveTextContent("Showing 1–15 of 15 players");
});

it("sorts before slicing and returns to page one on sorting and page size changes", () => {
  click("Page 12");
  click("Height");
  expect(screen.getByRole("status")).toHaveTextContent("Showing 1–25 of 300 players");
  const heights = roster.players.map((player) => player.heightCm);
  expect(within(rows()[0]).getByText(`${Math.min(...heights)} cm`)).toBeInTheDocument();
  click("Height");
  expect(within(rows()[0]).getByText(`${Math.max(...heights)} cm`)).toBeInTheDocument();
  click("Next page");
  select("Rows per page", "50");
  expect(screen.getByRole("status")).toHaveTextContent("Showing 1–50 of 300 players");
  select("Rows per page", "100");
  click("Page 3");
  expect(screen.getByRole("status")).toHaveTextContent("Showing 201–300 of 300 players");
});
