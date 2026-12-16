import { CountryFlag } from "@/components/foundations/country-flag";
import { PlayerPortrait } from "@/components/players/player-portrait";
import type { HeadCoach } from "@/types/roster";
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
            <p className="mt-2 text-body-sm">
              <CountryFlag countryCode={coach.nationalityCode} countryName={coach.nationality} />
            </p>
          </div>
        </div>
      ) : <p className="text-body-sm text-muted-foreground">Head coach information is unavailable.</p>}
    </OverviewSection>
  );
}
