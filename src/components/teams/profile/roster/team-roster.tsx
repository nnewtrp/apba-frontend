import { PlayerCard } from "@/components/players/player-card";
import { getRosterAge, getTeamHeadCoach, getTeamRoster } from "@/services/roster-service";
import type { TeamId } from "@/types/team";
import { getRosterBranding } from "@/utils/roster-branding";
import { HeadCoachSection } from "./head-coach-section";

export function TeamRoster({ slug }: { slug: TeamId }) {
  const players = getTeamRoster(slug);
  const coach = getTeamHeadCoach(slug);
  const branding = getRosterBranding(slug);

  return (
    <div className="@container space-y-6">
      <section aria-labelledby="team-roster">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="team-roster" className="font-bold uppercase">Roster</h2>
          <p className="text-body-sm text-muted-foreground">{players.length} players</p>
        </div>
        {players.length > 0 ? (
          <ul className="grid auto-rows-fr gap-3 @min-[17rem]:grid-cols-2 @min-[38rem]:grid-cols-3 @min-[55rem]:grid-cols-4 @min-[70rem]:grid-cols-5">
            {players.map((player) => (
              <li key={player.playerId} className="min-w-0">
                <PlayerCard player={player} variant="full" age={getRosterAge(player.dateOfBirth)} {...branding} />
              </li>
            ))}
          </ul>
        ) : <p className="text-body-sm text-muted-foreground">Roster information is unavailable.</p>}
      </section>
      <HeadCoachSection coach={coach} watermark={branding.watermark} />
    </div>
  );
}
