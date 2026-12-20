"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition, type KeyboardEvent } from "react";
import { Button } from "@/components/foundations/button";
import type { StandingsView } from "@/types/regular-season";
import { views, type StandingsLabels } from "./labels";

type Selection = { season: string; view: StandingsView };

type FiltersProps = {
  selected: Selection;
  options: readonly { value: string; label: string }[];
  status: string;
  labels: Pick<StandingsLabels, "season" | "views" | "view" | "loading">;
};

export function StandingsFilters({ selected, options, status, labels }: FiltersProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selection, setSelection] = useOptimistic(selected);

  function change(next: Selection) {
    const params = new URLSearchParams(window.location.search);
    params.set("season", next.season);
    params.set("view", next.view);
    startTransition(() => {
      setSelection(next);
      router.push(`/standings?${params}`, { scroll: false });
    });
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % views.length, ArrowLeft: (index + views.length - 1) % views.length,
      Home: 0, End: views.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    event.currentTarget.parentElement?.querySelectorAll("button")[target]?.focus();
    change({ ...selection, view: views[target] });
  }

  return (
    <div className="flex flex-col gap-3 tablet-portrait:flex-row tablet-portrait:items-center tablet-portrait:justify-between">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <label className="flex items-center gap-2 text-body-sm font-semibold">
          {labels.season}
          <span className="relative">
            <select
              className="h-12 cursor-pointer appearance-none rounded-default border border-input bg-surface pr-10 pl-4 text-body-md font-semibold tabular-nums shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2"
              value={selection.season}
              onChange={(event) => change({ ...selection, season: event.target.value })}
            >
              {options.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-4 right-3 size-4" />
          </span>
        </label>
        <span role="status" className="text-caption font-medium text-muted-foreground tablet-portrait:text-body-sm">
          {pending ? labels.loading : status}
        </span>
      </div>
      <div role="tablist" aria-label={labels.view} className="grid grid-cols-4 gap-1 rounded-card border border-border bg-surface p-1">
        {views.map((view, index) => (
          <Button
            key={view}
            id={`tab-${view}`}
            role="tab"
            aria-selected={selection.view === view}
            aria-controls="standings-panel"
            tabIndex={selection.view === view ? 0 : -1}
            size="sm"
            variant={selection.view === view ? "primary" : "ghost"}
            data-theme={view === "APL" ? "apl" : view === "ACL" ? "acl" : "apba"}
            className="min-w-0 aria-selected:inset-ring-1 aria-selected:inset-ring-primary-foreground/45 tablet-portrait:min-w-19"
            onClick={() => { if (view !== selection.view) change({ ...selection, view }); }}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {labels.views[view]}
          </Button>
        ))}
      </div>
    </div>
  );
}
