import { ArrowDown, ArrowUp, ChevronDown, Search, X } from "lucide-react";
import { useRef, type ComponentProps } from "react";
import { IconButton } from "@/components/foundations/icon-button";
import { basketballPositions } from "@/constants/basketball-positions";
import { playerColumns, type PlayerFilters, type PlayerSort, type PlayerTeam } from "@/utils/player-directory";

type PlayersFilterBarProps = {
  teams: readonly PlayerTeam[];
  nationalities: readonly [string, string][];
  filters: PlayerFilters;
  onFilter: (filters: PlayerFilters) => void;
  sort: PlayerSort;
  onSort: (sort: PlayerSort) => void;
};

const control = "h-12 w-full min-w-0 rounded-default border border-input bg-surface text-body-sm font-medium text-apba-navy shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function DirectorySelect({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <div className={`relative min-w-0 flex-1 ${className}`}>
      <select {...props} className={`${control} cursor-pointer appearance-none truncate pr-8 pl-3`} />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-4 right-2.5 size-4 text-muted-foreground" />
    </div>
  );
}

// Native select options can only display text. Use the ISO code's regional indicators.
function flagEmoji(code: string) {
  return String.fromCodePoint(...Array.from(code, (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

export function PlayersFilterBar({ teams, nationalities, filters, onFilter, sort, onSort }: PlayersFilterBarProps) {
  const search = useRef<HTMLInputElement>(null);
  const ascending = sort.direction === "ascending";

  return (
    <div className="grid grid-cols-2 gap-2 tablet-portrait:grid-cols-3 tablet-portrait:gap-3 tablet-landscape:grid-cols-[2fr_1.4fr_1fr_1.2fr]">
      <div className="relative col-span-full tablet-landscape:col-span-1">
        <Search aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-muted-foreground" />
        <input
          ref={search}
          type="search"
          aria-label="Search players"
          placeholder="Search players..."
          className={`${control} px-11 text-base placeholder:font-normal placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden`}
          value={filters.search}
          onChange={(event) => onFilter({ ...filters, search: event.target.value })}
        />
        {filters.search && (
          <IconButton
            variant="ghost" size="sm" aria-label="Clear search" className="absolute top-1 right-1"
            onClick={() => {
              onFilter({ ...filters, search: "" });
              search.current?.focus();
            }}
          >
            <X />
          </IconButton>
        )}
      </div>
      <DirectorySelect aria-label="Team" value={filters.team} onChange={(e) => onFilter({ ...filters, team: e.target.value })}>
        <option value="">All Teams</option>
        {teams.map((team) => <option key={team.slug} value={team.slug}>{team.name}</option>)}
      </DirectorySelect>
      <DirectorySelect aria-label="Position" value={filters.position} onChange={(e) => onFilter({ ...filters, position: e.target.value })}>
        <option value="">All Positions</option>
        {Object.entries(basketballPositions).map(([code, name]) => (
          <option key={code} value={code}>{name} ({code})</option>
        ))}
      </DirectorySelect>
      <DirectorySelect
        className="max-[31rem]:col-span-full"
        aria-label="Nationality"
        value={filters.nationality}
        onChange={(e) => onFilter({ ...filters, nationality: e.target.value })}
      >
        <option value="">All Nationalities</option>
        {nationalities.map(([code, name]) => <option key={code} value={code}>{flagEmoji(code)} {name}</option>)}
      </DirectorySelect>
      <div className="flex min-w-0 gap-2 max-[31rem]:col-span-full tablet-portrait:hidden">
        <DirectorySelect
          aria-label="Sort by"
          value={sort.key}
          onChange={(event) => {
            const column = playerColumns.find(({ key }) => key === event.target.value);
            if (column) onSort({ key: column.key, direction: "ascending" });
          }}
        >
          {playerColumns.map(({ key, label }) => <option key={key} value={key}>Sort by {key === "fullName" ? "name" : label.toLowerCase()}</option>)}
        </DirectorySelect>
        <IconButton
          variant="ghost"
          aria-label={ascending ? "Sort descending" : "Sort ascending"}
          className="bg-surface text-primary border-input"
          onClick={() => onSort({ ...sort, direction: ascending ? "descending" : "ascending" })}
        >
          {ascending ? <ArrowUp /> : <ArrowDown />}
        </IconButton>
      </div>
    </div>
  );
}
