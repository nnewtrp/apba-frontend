import Image from "next/image";
import { PlayerPortrait } from "@/components/players/player-portrait";
import type { HomeData } from "./home-data";
import { SectionHeader } from "./section-header";

const titles = { PPG: "Points per game", RPG: "Rebounds per game", APG: "Assists per game" };

export function HomePlayerLeaders({ leaders }: Pick<HomeData, "leaders">) {
  if (!leaders.length) return null;
  return (
    <section aria-labelledby="home-leaders">
      <SectionHeader id="home-leaders" title="Player Leaders" href="/stats" action="View All Stats" />
      <div className="grid gap-4 tablet-portrait:grid-cols-3">
        {leaders.map(({ category, value, team, player }) => (
          <article key={category} className="rounded-card border border-border bg-card p-4 text-card-foreground shadow-xs">
            <h3 className="flex items-center justify-between gap-2 text-heading-5 font-bold">
              {titles[category]} <span className="text-caption text-muted-foreground">{category}</span>
            </h3>
            <div className="mt-3 flex items-center gap-3">
              <PlayerPortrait thumbnail name={player.fullName} portrait={player.portrait} />
              <div className="min-w-0 text-body-sm">
                <p className="font-bold wrap-anywhere">{player.fullName}</p>
                <p className="flex items-center gap-1 text-muted-foreground">
                  <Image {...team.logos.minimal} alt="" unoptimized className="size-6 object-contain" />
                  {team.nickname}
                </p>
              </div>
              <strong className="game-score ml-auto text-heading-2">{value.toFixed(1)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
