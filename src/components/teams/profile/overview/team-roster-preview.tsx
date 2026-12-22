import { PlayerCard } from "@/components/players/player-card";
import type { RosterPlayer } from "@/types/roster";
import type { TeamId } from "@/types/team";
import { getRosterBranding } from "@/utils/roster-branding";
import { OverviewSection } from "./overview-section";

export function TeamRosterPreview({ slug, players }: { slug: TeamId; players: readonly RosterPlayer[] }) {
  const branding = getRosterBranding(slug);

  return (
    <div className="@container [&_a:hover]:text-(--overview-primary)">
      <OverviewSection id="roster-preview" title="Roster Preview" action={{ href: `/teams/${slug}/roster`, label: "Full Roster" }}>
        {players.length > 0 ? (
          <ul className="grid auto-rows-fr gap-3 @min-[18rem]:grid-cols-2 @min-[31rem]:grid-cols-3 @min-[50rem]:grid-cols-5">
            {players.map((player) => (
              <li key={player.playerId} className="min-w-0">
                <PlayerCard player={player} variant="compact" {...branding} />
              </li>
            ))}
          </ul>
        ) : <p className="text-body-sm text-muted-foreground">Roster information is unavailable.</p>}
      </OverviewSection>
    </div>
  );
}
