import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getPlayoffSeries } from "@/services/game-service";
import { getPlayoffBracket } from "@/services/playoff-bracket-service";
import { getStandings } from "@/services/standings-service";
import { StandingsContent } from "../standings-content";
import { PlayoffContent } from "./playoff-content";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

async function show(season?: string) {
  return render(await PlayoffContent({ searchParams: Promise.resolve({ season }) }));
}

it("defaults to the planned bracket without publishing participants, scores or game links", async () => {
  const { container } = await show();
  expect(screen.getByRole("combobox")).toHaveValue("2027");
  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["2027", "2026", "2025", "2024"]);
  expect(screen.getByRole("status")).toHaveTextContent("Playoffs not started");
  expect(screen.getByRole("complementary")).toHaveTextContent("1 October – 21 November 2027");
  expect(screen.getByText("To be determined")).toBeVisible();
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(container.querySelectorAll("[data-series]")).toHaveLength(11);
  expect(container.querySelectorAll("[data-series] img, button[data-series], [data-winner], a[href^='/teams/']")).toHaveLength(0);
  expect(screen.getAllByText("–", { selector: ".game-score" })).toHaveLength(22);
  expect(container.querySelectorAll('[data-connection="shared"]')).toHaveLength(2);
  const bracket = await getPlayoffBracket();
  for (const rounds of [bracket.APL, bracket.ACL]) {
    for (const semi of rounds.semifinals) {
      expect(semi.sources).toEqual(rounds.wildcards.map((card) => card.seriesId));
    }
  }
  fireEvent.click(screen.getByRole("button", { name: "ASEAN Finals" }));
  expect(screen.getByRole("button", { name: "ASEAN Finals" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "2025" } });
  expect(mockPush).toHaveBeenCalledWith("/standings/playoffs?season=2025", { scroll: false });
});

it.each([
  ["2024", "Manila Bayhawks"],
  ["2025", "Jakarta Garuda"],
  ["2026", "Bangkok Guardians"],
])("renders all played series and connects each reseeded winner in %s", async (season, champion) => {
  const { container } = await show(season);
  const bracket = await getPlayoffBracket(season);
  const records = await getPlayoffSeries(season);
  const { APL, ACL } = await getStandings(season);
  const seeds = new Map<string, number>([...APL, ...ACL].map((row) => [row.teamId, row.conferenceRank]));
  expect(screen.getByRole("link", { name: champion })).toHaveAttribute("href", `/teams/${bracket.champion?.team.slug}`);
  expect(container.querySelectorAll("button[data-series]")).toHaveLength(11);
  expect(container.querySelectorAll("[data-winner]")).toHaveLength(11);
  const cards = [bracket.final];
  for (const rounds of [bracket.APL, bracket.ACL]) {
    cards.push(...rounds.wildcards, ...rounds.semifinals, rounds.final);
    expect(bracket.final.sources).toContain(rounds.final.seriesId);
    rounds.semifinals.forEach((semi, index) => {
      expect(rounds.final.sources).toContain(semi.seriesId);
      expect(semi.sources).toEqual([rounds.wildcards[index].seriesId]);
      const advancing = rounds.wildcards[index].participants.find((side) => side.winner);
      expect(semi.participants[1].team).toEqual(advancing?.team);
    });
    expect(rounds.semifinals[0].participants[1].team!.seed).toBeGreaterThan(rounds.semifinals[1].participants[1].team!.seed);
  }
  for (const card of cards) {
    const record = records.find((item) => item.seriesId === card.seriesId)!;
    const button = container.querySelector(`[data-series="${card.seriesId}"]`)!;
    expect(card.games.map((game) => game.gameId)).toEqual(record.gameIds);
    expect(card.games.map((game) => game.seriesGameNumber)).toEqual(card.games.map((_, i) => i + 1));
    for (const [i, side] of card.participants.entries()) {
      const id = i ? record.lowerSeedTeamId! : record.higherSeedTeamId!;
      expect(side.team?.slug).toBe(id);
      const row = button.children[i];
      expect(row.firstElementChild?.textContent).toBe(String(seeds.get(id)));
      expect(row.lastElementChild?.textContent).toBe(String(i ? record.lowerSeedWins : record.higherSeedWins));
      expect(row.hasAttribute("data-winner")).toBe(id === record.winnerTeamId);
    }
  }
});

it("shows only the three played games of the 2026 sweep with venue and team details", async () => {
  const modal = jest.fn(function (this: HTMLDialogElement) { this.open = true; });
  const original = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = modal;
  const { container } = await show("2026");
  expect(screen.getByText("Won the ASEAN Finals 3–0")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /APBA ASEAN Finals.*Manila Bayhawks 0.*Bangkok Guardians 3/ }));
  HTMLDialogElement.prototype.showModal = original;
  const dialog = within(screen.getByRole("dialog", { name: "APBA ASEAN Finals" }));
  expect(modal).toHaveBeenCalled();
  expect(dialog.getAllByRole("listitem")).toHaveLength(3);
  expect(dialog.getAllByRole("link")).toHaveLength(2);
  const last = dialog.getAllByRole("listitem")[2];
  expect(last).toHaveTextContent("15 November 2026");
  expect(last).toHaveTextContent("89");
  expect(last).toHaveTextContent("83");
  expect(last).toHaveTextContent("Indoor Stadium Huamark");
  fireEvent(container.querySelector("dialog")!, new Event("close"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps the season in both standings links and retains regular-season filters", async () => {
  const regular = render(await StandingsContent({ searchParams: Promise.resolve({ season: "2025", view: "ACL" }) }));
  expect(screen.getByRole("link", { name: "Playoff Bracket" })).toHaveAttribute("href", "/standings/playoffs?season=2025");
  expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("ACL");
  regular.unmount();
  await show("2025");
  expect(screen.getByRole("link", { name: "Regular Season" })).toHaveAttribute("href", "/standings?season=2025");
  expect(screen.getByRole("link", { name: "Playoff Bracket" })).toHaveAttribute("aria-current", "page");
});
