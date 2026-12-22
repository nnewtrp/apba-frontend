import type { TeamId } from "@/types/team";

export const statuses = ["all", "upcoming", "results"] as const;
export const venues = ["all", "home", "away"] as const;

export type ScheduleFilters = {
  season: string;
  status: typeof statuses[number];
  venue: typeof venues[number];
};

export function defaultFilters(season: string, currentSeasonId: string): ScheduleFilters {
  return { season, status: season === currentSeasonId ? "upcoming" : "all", venue: "all" };
}

export function scheduleHref(slug: TeamId, filters: ScheduleFilters) {
  return `/teams/${slug}/schedule?${new URLSearchParams(filters)}`;
}
