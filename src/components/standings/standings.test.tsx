import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import { getSeasonById } from "@/services/season-service";
import { getStandings } from "@/services/standings-service";
import { getTeams } from "@/services/team-service";
import { standingsLabels, views } from "./labels";
import { StandingsContent } from "./standings-content";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

const labels = standingsLabels.en;

async function show(query: Record<string, string>, locale: keyof typeof standingsLabels = "en") {
  render(await StandingsContent({ searchParams: Promise.resolve(query), locale }));
}

describe.each(["2027", "2026", "2025", "2024"])("%s standings", (season) => {
  it.each(views)("renders the %s view with conference-specific positions and links", async (view) => {
    await show({ season, view });
    const metadata = await getSeasonById(season);
    const tables = screen.getAllByRole("table");
    const teams = await getTeams();
    const conferenceRows = await getStandings(season);
    const selected = view === "ALL" ? ["APL", "ACL"] as const : [view];
    expect(tables).toHaveLength(selected.length);
    expect(screen.getByRole("combobox")).toHaveValue(season);
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(view);
    expect(screen.getByRole("status")).toHaveTextContent(labels.status[metadata.status]);
    expect(document.querySelector("time")).toHaveAttribute("datetime", metadata.standingsUpdatedAt);
    const positions = labels.positions[metadata.playoffStatus === "completed" ? "completed" : "in-progress"];
    const legend = within(screen.getByRole("region", { name: labels.qualification }));
    expect(legend.getByText(positions.semifinal)).toBeVisible();
    expect(legend.getByText(positions.wildcard)).toBeVisible();

    for (const [index, table] of tables.entries()) {
      const code = selected[index];
      expect(table).toHaveAccessibleName(labels.tables[code]);
      const rows = [...table.querySelectorAll("tbody tr")];
      const overall = code === "APBA";
      expect(rows).toHaveLength(overall ? 20 : 10);
      expect(table.querySelectorAll("thead th")).toHaveLength(overall ? 14 : 13);
      expect(table.querySelectorAll('[data-position="semifinal"]')).toHaveLength(overall ? 4 : 2);
      expect(table.querySelectorAll('[data-position="wildcard"]')).toHaveLength(overall ? 8 : 4);
      const links = new Set<string>();
      rows.forEach((row, i) => {
        const link = row.querySelector("a")!;
        const team = teams.find((item) => item.name === link.textContent)!;
        const conference = team.conference === "apl" ? "APL" : "ACL";
        const record = conferenceRows[conference].find((item) => item.teamId === team.slug)!;
        expect(link).toHaveAttribute("href", `/teams/${team.slug}`);
        expect(link.querySelector("img")).toHaveAttribute("src", team.logos.minimal.src);
        links.add(link.href);
        expect(row.children[0].firstChild?.nextSibling?.textContent).toBe(String(i + 1));
        if (overall) expect(row.children[2]).toHaveTextContent(`${conference} ${record.rank}`);
        else {
          expect(conference).toBe(code);
          expect(record.rank).toBe(i + 1);
        }
        const offset = overall ? 3 : 2;
        expect(row.children[offset + 1].textContent).toBe(String(record.wins));
        expect(row.children[offset + 2].textContent).toBe(String(record.losses));
        const marker = row.querySelector("[data-position]");
        if (record.rank <= 6) {
          const position = record.rank <= 2 ? "semifinal" : "wildcard";
          expect(marker).toHaveAttribute("data-position", position);
          expect(marker).toHaveAttribute("data-theme", team.conference);
          expect(row.children[0]).toHaveTextContent(positions[position]);
        } else expect(marker).toBeNull();
      });
      expect(links.size).toBe(rows.length);
    }
  });
});

it("defaults to the current season and lists all four tabs and newest-first seasons", async () => {
  await show({});
  expect(screen.getByRole("combobox")).toHaveValue("2027");
  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["2027", "2026", "2025", "2024"]);
  expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["ALL", "APL", "ACL", "APBA"]);
  expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("ALL");
  expect(screen.getAllByRole("table")).toHaveLength(2);
});

it("uses Thai descriptions while keeping official team names and stat abbreviations", async () => {
  await show({ season: "2026-27", view: "APL" }, "th");
  expect(screen.getByRole("combobox", { name: "ฤดูกาล" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Manila Lakans" })).toBeVisible();
  expect(screen.getByRole("columnheader", { name: "อัตราการชนะ" })).toHaveTextContent("PCT");
});
