"use client";

import { useState } from "react";
import { Button } from "@/components/foundations/button";
import { TeamCard, type DirectoryTeam } from "@/components/teams/team-card";

const filters = [
  { value: "all", label: "All", theme: "apba" },
  { value: "apl", label: "APL", theme: "apl" },
  { value: "acl", label: "ACL", theme: "acl" },
] as const;

export function TeamDirectory({ teams }: { teams: readonly DirectoryTeam[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("all");
  const visibleTeams = filter === "all" ? teams : teams.filter((team) => team.conference === filter);

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Filter by conference" className="inline-flex gap-1 rounded-card border border-border bg-surface p-1">
        {filters.map(({ value, label, theme }) => (
          <Button
            key={value}
            data-theme={theme}
            size="sm"
            variant={filter === value ? "primary" : "ghost"}
            aria-pressed={filter === value}
            aria-controls="team-grid"
            onClick={() => setFilter(value)}
            className="min-w-14"
          >
            {label}
          </Button>
        ))}
      </div>
      <p role="status" className="sr-only">{visibleTeams.length} teams</p>
      <ul id="team-grid" aria-label="Teams" className="grid auto-rows-fr grid-cols-2 gap-3 tablet-portrait:grid-cols-3 tablet-portrait:gap-4 tablet-landscape:grid-cols-4 desktop:grid-cols-5">
        {visibleTeams.map((team) => (
          <li className="min-w-0" key={team.slug}><TeamCard {...team} /></li>
        ))}
      </ul>
    </div>
  );
}
