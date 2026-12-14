import { MapPin, Users } from "lucide-react";
import type { TeamArena, TeamId } from "@/types/team";
import { OverviewSection } from "./overview-section";
import { TeamArenaImage } from "./team-arena-image";

const capacity = new Intl.NumberFormat("en");

export function TeamHomeArena({ slug, arena }: { slug: TeamId; arena: TeamArena }) {
  return (
    <OverviewSection id="home-arena" title="Home Arena">
      <TeamArenaImage key={slug} slug={slug} arenaName={arena.name} />
      <h3 className="text-heading-4 font-bold wrap-anywhere">{arena.name}</h3>
      <p className="mt-1 flex items-start gap-2 text-body-sm text-muted-foreground">
        <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{arena.location}</span>
      </p>
      <dl className="mt-4 border-t border-border pt-3">
        <dt className="flex items-center gap-2 text-body-sm text-muted-foreground">
          <Users aria-hidden="true" className="size-4" />
          Planning Capacity
        </dt>
        <dd className="font-heading text-2xl font-bold tabular-nums text-(--overview-primary)">{capacity.format(arena.planningCapacity)}</dd>
      </dl>
    </OverviewSection>
  );
}
