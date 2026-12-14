import Image from "next/image";
import { gameCategoryThemes } from "@/constants/theme";
import type { TeamId } from "@/types/team";
import type { OverviewGame } from "@/types/team-overview";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";
import { OverviewSection } from "./overview-section";

const categoryLabels = { apl: "APL", acl: "ACL", interleague: "Interleague" } as const;

function MatchupTeam({ team }: { team: OverviewGame["home"] }) {
  return (
    <div className="min-w-0 text-center">
      <Image {...team.logos.minimal} alt="" unoptimized className="mx-auto mb-1 size-14 object-contain tablet-portrait:size-18" />
      <p className="wrap-anywhere text-body-sm">{team.city}</p>
      <p className="font-heading text-heading-5 leading-heading font-extrabold wrap-anywhere uppercase" style={{ color: getTeamTextColorOnWhite(team.colors.primary.hex) }}>
        {team.nickname}
      </p>
    </div>
  );
}

export function TeamNextGame({ slug, game }: { slug: TeamId; game: OverviewGame | null }) {
  return (
    <OverviewSection id="next-game" title="Next Game" action={{ href: `/teams/${slug}/schedule`, label: "View schedule" }}>
      {game ? (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-3 rounded-default bg-neutral-white p-3 text-neutral-charcoal">
          <MatchupTeam team={game.away} />
          <span className="text-body-sm text-neutral-grey">at</span>
          <MatchupTeam team={game.home} />
          <div className="col-span-full space-y-1 border-t border-neutral-light-grey pt-3 text-center">
            <p className="text-body-sm font-semibold">
              <time dateTime={game.startsAt}>
                {new Intl.DateTimeFormat("en", {
                  month: "short", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit",
                  timeZone: game.timeZone, timeZoneName: "short",
                }).format(new Date(game.startsAt))}
              </time>
            </p>
            <p className="text-body-sm text-neutral-grey">{game.home.slug === slug ? "Home" : "Away"} · {game.venue}</p>
            <span data-theme={gameCategoryThemes[game.category]} className="inline-block rounded-pill bg-primary px-2 py-0.5 text-caption font-semibold text-primary-foreground">
              {categoryLabels[game.category]}
            </span>
          </div>
        </div>
      ) : <p className="text-body-sm text-muted-foreground">No upcoming games scheduled.</p>}
    </OverviewSection>
  );
}
