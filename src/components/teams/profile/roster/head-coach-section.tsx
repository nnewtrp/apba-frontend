import { PlayerPortrait } from "@/components/players/player-portrait";
import type { HeadCoach } from "@/types/roster";
import { getCountryFlag } from "@/utils/country-flag";
import { OverviewSection } from "../overview/overview-section";

export function HeadCoachSection({ coach, watermark }: { coach?: HeadCoach; watermark?: string }) {
  return (
    <OverviewSection id="head-coach" title="Head Coach">
      {coach ? (
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-28 shrink-0 overflow-hidden rounded-default border border-border border-t-2 border-t-team-primary tablet-portrait:w-36">
            <PlayerPortrait key={coach.coachId} name={coach.fullName} portrait={coach.portrait} watermark={watermark} />
          </div>
          <div className="min-w-0 flex-[1_1_8rem]">
            <h3 className="font-bold wrap-anywhere">{coach.fullName}</h3>
            <p className="text-body-sm text-muted-foreground">{coach.role}</p>
            <p className="mt-2 flex items-baseline gap-1.5 text-body-sm">
              <span aria-hidden="true">{getCountryFlag(coach.nationalityCode)}</span>
              <span>{coach.nationality}</span>
            </p>
          </div>
        </div>
      ) : <p className="text-body-sm text-muted-foreground">Head coach information is unavailable.</p>}
    </OverviewSection>
  );
}
