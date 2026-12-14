import Image from "next/image";
import type { TeamId } from "@/types/team";
import type { TeamRecentResult } from "@/types/team-overview";
import { OverviewSection } from "./overview-section";

export function TeamRecentResults({ slug, results }: { slug: TeamId; results: readonly TeamRecentResult[] }) {
  return (
    <OverviewSection id="recent-results" title="Recent Results" action={{ href: `/teams/${slug}/schedule`, label: "Full schedule" }}>
      {results.length > 0 ? (
        <ul className="divide-y divide-border">
          {results.map(({ game, opponent, designation, teamScore, opponentScore, result }) => (
            <li key={game.id} className="flex items-center gap-2.5 py-2.5">
              <Image {...opponent.logos.minimal} alt="" unoptimized className="size-10 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="text-body-sm font-semibold wrap-anywhere">{opponent.name}</p>
                <p className="text-caption text-muted-foreground">
                  {designation} · <time dateTime={game.startsAt}>
                    {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: game.timeZone }).format(new Date(game.startsAt))}
                  </time>
                </p>
              </div>
              <span className="font-heading font-bold tabular-nums">{teamScore}–{opponentScore}</span>
              <span className={`rounded-sm px-1.5 py-0.5 text-caption font-bold text-neutral-white ${result === "win" ? "bg-green-800" : "bg-status-error"}`}>
                <span aria-hidden="true">{result === "win" ? "W" : "L"}</span>
                <span className="sr-only">{result === "win" ? "Win" : "Loss"}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="text-body-sm text-muted-foreground">No completed games yet.</p>}
    </OverviewSection>
  );
}
