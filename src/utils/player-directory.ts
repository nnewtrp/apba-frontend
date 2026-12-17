import type { RosterPlayer } from "@/types/roster";
import type { Team, TeamLogo } from "@/types/team";

export type PlayerTeam = Pick<Team, "slug" | "name"> & {
  logo: TeamLogo;
  numberColor: string;
};

export type DirectoryPlayer = Omit<RosterPlayer, "dateOfBirth"> & {
  age: number | null;
  team: PlayerTeam;
};

export const playerColumns = [
  { key: "fullName", label: "Player" },
  { key: "team", label: "Team" },
  { key: "primaryPosition", label: "Position" },
  { key: "nationality", label: "Nationality" },
  { key: "age", label: "Age" },
  { key: "heightCm", label: "Height" },
  { key: "weightKg", label: "Weight" },
] as const;

export type PlayerSort = {
  key: (typeof playerColumns)[number]["key"];
  direction: "ascending" | "descending";
};

export const emptyFilters = { search: "", team: "", position: "", nationality: "" };
export type PlayerFilters = typeof emptyFilters;

const collator = new Intl.Collator("en", { sensitivity: "base" });

function normalizeName(name: string) {
  return name.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}

function comparePlayers(a: DirectoryPlayer, b: DirectoryPlayer, key: PlayerSort["key"]) {
  switch (key) {
    case "team": return collator.compare(a.team.name, b.team.name);
    case "age": return (a.age ?? 0) - (b.age ?? 0);
    case "heightCm":
    case "weightKg": return a[key] - b[key];
    default: return collator.compare(a[key], b[key]);
  }
}

export function getPlayerPage(
  players: readonly DirectoryPlayer[],
  filters: PlayerFilters,
  sort: PlayerSort,
  page: number,
  pageSize: number,
) {
  const query = normalizeName(filters.search);
  const matches = players.filter((player) =>
    (!query || normalizeName(player.fullName).includes(query))
    && (!filters.team || player.teamSlug === filters.team)
    && (!filters.position || player.primaryPosition === filters.position)
    && (!filters.nationality || player.nationalityCode === filters.nationality),
  );
  const direction = sort.direction === "ascending" ? 1 : -1;
  matches.sort((a, b) =>
    direction * comparePlayers(a, b, sort.key)
    || collator.compare(a.fullName, b.fullName)
    || collator.compare(a.playerId, b.playerId),
  );

  const total = matches.length;
  const pageCount = Math.ceil(total / pageSize);
  const currentPage = Math.max(1, Math.min(page, pageCount));
  const offset = (currentPage - 1) * pageSize;
  return {
    rows: matches.slice(offset, offset + pageSize),
    total, pageCount, currentPage,
    start: total ? offset + 1 : 0,
    end: Math.min(offset + pageSize, total),
  };
}
