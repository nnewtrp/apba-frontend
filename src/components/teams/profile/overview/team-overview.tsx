import type { CSSProperties } from "react";
import type { TeamOverviewData } from "@/types/team-overview";
import { getTeamTextColorOnWhite } from "@/utils/team-colors";
import { TeamColorsPreview } from "./team-colors-preview";
import { TeamHomeArena } from "./team-home-arena";
import { TeamLatestNews } from "./team-latest-news";
import { TeamNextGame } from "./team-next-game";
import { TeamPerformanceSummary } from "./team-performance-summary";
import { TeamRecentResults } from "./team-recent-results";
import { TeamRosterPreview } from "./team-roster-preview";

export function TeamOverview({ team, performance, nextGame, recentResults, rosterPreview, latestNews }: TeamOverviewData) {
  const { slug, conference, arena, colors } = team;
  const noCompetition = !performance && !nextGame && recentResults.length === 0;
  const style = { "--overview-primary": getTeamTextColorOnWhite(colors.primary.hex) } as CSSProperties;

  return (
    <div className="space-y-5 tablet-landscape:space-y-6" style={style}>
      <TeamPerformanceSummary conference={conference} performance={performance} />
      <div className="grid items-start gap-4 tablet-portrait:gap-5 tablet-landscape:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] tablet-landscape:gap-6">
        <div className="grid min-w-0 gap-4 tablet-portrait:gap-5 tablet-landscape:col-start-1 tablet-landscape:row-start-1 tablet-landscape:gap-6">
          <TeamNextGame slug={slug} game={nextGame} />
          <TeamRecentResults slug={slug} results={recentResults} />
          <TeamRosterPreview slug={slug} players={rosterPreview} />
          <TeamLatestNews slug={slug} articles={latestNews} />
        </div>
        <div className={`grid min-w-0 gap-4 tablet-portrait:gap-5 tablet-landscape:col-start-2 tablet-landscape:row-start-1 tablet-landscape:gap-6 ${noCompetition ? "max-tablet-landscape:row-start-1" : ""}`}>
          <TeamHomeArena slug={slug} arena={arena} />
          <TeamColorsPreview slug={slug} colors={colors} />
        </div>
      </div>
    </div>
  );
}
