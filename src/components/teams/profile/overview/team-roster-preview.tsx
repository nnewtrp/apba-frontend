import { UserRound } from "lucide-react";
import Image from "next/image";
import type { TeamId } from "@/types/team";
import type { OverviewRosterMember } from "@/types/team-overview";
import { OverviewSection } from "./overview-section";

export function TeamRosterPreview({ slug, players }: { slug: TeamId; players: readonly OverviewRosterMember[] }) {
  return (
    <OverviewSection id="roster-preview" title="Roster Preview" action={{ href: `/teams/${slug}/roster`, label: "View roster" }}>
      {players.length > 0 ? (
        <ul className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 desktop-lg:grid-cols-5">
          {players.map((player) => (
            <li key={player.id} className="overflow-hidden rounded-default border border-border border-t-2 border-t-team-primary">
              <div className="relative flex aspect-square items-center justify-center bg-surface-muted">
                {player.photo
                  ? <Image {...player.photo} alt="" unoptimized className="size-full object-cover" />
                  : <UserRound aria-hidden="true" className="size-8 text-muted-foreground" />}
              </div>
              <div className="p-2">
                <p className="text-body-sm font-semibold wrap-anywhere">#{player.number} {player.name}</p>
                <p className="text-caption text-muted-foreground">{player.position}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-body-sm text-muted-foreground">Roster information is unavailable.</p>}
    </OverviewSection>
  );
}
