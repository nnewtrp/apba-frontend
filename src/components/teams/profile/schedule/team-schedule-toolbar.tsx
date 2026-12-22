"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Button } from "@/components/foundations/button";
import type { TeamId } from "@/types/team";
import { defaultFilters, scheduleHref, statuses, venues, type ScheduleFilters } from "./schedule-filters";

type ToolbarProps = {
  slug: TeamId;
  selected: ScheduleFilters;
  seasons: readonly { value: string; label: string }[];
  currentSeasonId: string;
};

const statusLabels = { all: "All Games", upcoming: "Upcoming", results: "Results" };
const venueLabels = { all: "All Venues", home: "Home", away: "Away" };
const selectStyle = "h-12 w-full cursor-pointer appearance-none rounded-default border border-input bg-surface pr-9 pl-3 text-body-sm font-semibold shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2";
const chevronStyle = "pointer-events-none absolute top-4 right-3 size-4";

export function TeamScheduleToolbar({ slug, selected, seasons, currentSeasonId }: ToolbarProps) {
  const router = useRouter();
  const [selection, setSelection] = useOptimistic(selected);
  const [pending, startTransition] = useTransition();

  function change(next: ScheduleFilters) {
    startTransition(() => {
      setSelection(next);
      router.push(scheduleHref(slug, next), { scroll: false });
    });
  }

  return (
    <div aria-busy={pending} className="grid grid-cols-2 items-center gap-2 tablet-portrait:flex tablet-portrait:flex-wrap tablet-portrait:gap-3">
      <label className="relative tablet-portrait:w-28">
        <span className="sr-only">Season</span>
        <select className={selectStyle} value={selection.season}
          onChange={(event) => change(defaultFilters(event.target.value, currentSeasonId))}>
          {seasons.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
        <ChevronDown aria-hidden className={chevronStyle} />
      </label>
      <label className="relative tablet-portrait:w-36">
        <span className="sr-only">Venue</span>
        <select className={selectStyle} value={selection.venue}
          onChange={(event) => change({ ...selection, venue: venues.find((value) => value === event.target.value) ?? "all" })}>
          {venues.map((venue) => <option key={venue} value={venue}>{venueLabels[venue]}</option>)}
        </select>
        <ChevronDown aria-hidden className={chevronStyle} />
      </label>
      <div role="group" aria-label="Game status" className="col-span-full grid grid-cols-3 gap-1 rounded-card border border-border bg-surface p-1">
        {statuses.map((status) => (
          <Button key={status} size="sm" aria-pressed={selection.status === status}
            variant={selection.status === status ? "primary" : "ghost"}
            className="min-w-0 max-sm:px-1"
            onClick={() => { if (status !== selection.status) change({ ...selection, status }); }}>
            {statusLabels[status]}
          </Button>
        ))}
      </div>
      {pending && <span role="status" className="sr-only">Loading games…</span>}
    </div>
  );
}
