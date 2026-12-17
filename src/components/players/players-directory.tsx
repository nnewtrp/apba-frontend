"use client";

import { SearchX, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/foundations/button";
import { emptyFilters, getPlayerPage, type DirectoryPlayer, type PlayerSort, type PlayerTeam } from "@/utils/player-directory";
import { PlayersFilterBar } from "./players-filter-bar";
import { PlayersPagination } from "./players-pagination";
import { PlayersTable } from "./players-table";

type PlayersDirectoryProps = {
  players: readonly DirectoryPlayer[];
  teams: readonly PlayerTeam[];
};

export function PlayersDirectory({ players, teams }: PlayersDirectoryProps) {
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState<PlayerSort>({ key: "fullName", direction: "ascending" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const results = useRef<HTMLParagraphElement>(null);
  const nationalities = useMemo(() => {
    const countries = new Map(players.map((player) => [player.nationalityCode, player.nationality]));
    return [...countries].sort((a, b) => a[1].localeCompare(b[1], "en"));
  }, [players]);

  const { rows, currentPage, pageCount, start, end, total } = getPlayerPage(players, filters, sort, page, pageSize);

  function changeFilters(next: typeof filters) {
    setFilters(next);
    setPage(1);
  }

  function changeSort(next: PlayerSort) {
    setSort(next);
    setPage(1);
  }

  function changePage(next: number) {
    setPage(next);
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }

  return (
    <section aria-label="Players directory" className="space-y-4">
      <PlayersFilterBar
        teams={teams}
        nationalities={nationalities}
        filters={filters}
        onFilter={changeFilters}
        sort={sort}
        onSort={changeSort}
      />
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-2">
        <p ref={results} tabIndex={-1} role="status" className="scroll-mt-24 text-body-sm text-muted-foreground tabular-nums">
          Showing <strong className="text-foreground">{total ? `${start}–${end}` : 0}</strong> of <strong className="text-foreground">{total}</strong> {total === 1 ? "player" : "players"}
        </p>
        {Object.values(filters).some(Boolean) && (
          <Button variant="ghost" size="sm" onClick={() => changeFilters(emptyFilters)}>
            <X aria-hidden="true" className="size-4" /> Clear Filters
          </Button>
        )}
      </div>
      {total ? (
        <>
          <PlayersTable players={rows} sort={sort} onSort={changeSort} />
          <PlayersPagination
            page={currentPage}
            pageCount={pageCount}
            pageSize={pageSize}
            onPage={changePage}
            onPageSize={(size) => {
              setPageSize(size);
              changePage(1);
            }}
          />
        </>
      ) : (
        <div className="rounded-card border border-border bg-surface px-4 py-12 text-center">
          <SearchX aria-hidden="true" className="mx-auto mb-3 size-8 text-muted-foreground" />
          <p className="font-semibold">No players match your search or filters.</p>
        </div>
      )}
    </section>
  );
}
