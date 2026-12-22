"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Button } from "@/components/foundations/button";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { GamePhase } from "@/types/regular-season";
import type { Team } from "@/types/team";
import { defaultGamesDate, gamesHref, type GamesSeason, type GamesSelection } from "@/utils/games";
import { GamesDateNavigation } from "./date-navigation";
import { gamesLabels, type GamesLocale } from "./labels";

type ControlsProps = {
  selected: GamesSelection;
  seasons: readonly GamesSeason[];
  currentSeasonId: string;
  teams: readonly Pick<Team, "name" | "slug">[];
  dates: readonly string[];
  locale: GamesLocale;
};

const phases = ["regular-season", "all-star", "playoffs"] as const;

const selectStyle = "h-12 w-full min-w-0 cursor-pointer appearance-none truncate rounded-default border border-input bg-surface pr-9 pl-3 text-body-sm font-semibold shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2";

export function GamesControls({ selected, seasons, currentSeasonId, teams, dates, locale }: ControlsProps) {
  const router = useRouter();
  const [selection, setSelection] = useOptimistic(selected);
  const [pending, startTransition] = useTransition();
  const labels = gamesLabels[locale];
  const season = seasons.find((item) => item.seasonId === selection.seasonId)!;

  function change(patch: Partial<GamesSelection>) {
    const next = { ...selection, ...patch };
    const href = gamesHref(next);
    if (href === gamesHref(selection)) return;
    startTransition(() => {
      setSelection(next);
      router.push(href, { scroll: false });
    });
  }

  const competitions = selection.phase === "playoffs" ? ["ALL", "APL", "ACL", "APBA"] as const
    : ["ALL", "APL", "ACL", "INT"] as const;

  function changePhase(phase?: GamePhase) {
    change({
      phase, competition: "ALL", teamId: phase === "all-star" ? undefined : selection.teamId,
      date: defaultGamesDate(season, currentSeasonId, phase),
    });
  }

  function changeSeason(seasonId: string) {
    const next = seasons.find((item) => item.seasonId === seasonId)!;
    change({ seasonId, date: defaultGamesDate(next, currentSeasonId, selection.phase) });
  }

  return (
    <div aria-busy={pending} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid w-full min-w-0 grid-cols-[7rem_minmax(0,1fr)] gap-2 tablet-portrait:w-auto tablet-portrait:grid-cols-[7rem_16rem_12rem] tablet-portrait:gap-3">
          <label className="relative">
            <span className="sr-only">{labels.season}</span>
            <select className={selectStyle} value={selection.seasonId} onChange={(event) => changeSeason(event.target.value)}>
              {seasons.map((item) => <option key={item.seasonId} value={item.seasonId}>{item.label}</option>)}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-3 size-4" />
          </label>
          <label className="relative min-w-0">
            <span className="sr-only">{labels.team}</span>
            <select className={selectStyle} value={selection.teamId ?? ""} disabled={selection.phase === "all-star"}
              onChange={(event) => change({ teamId: teams.find(({ slug }) => slug === event.target.value)?.slug })}>
              <option value="">{labels.allTeams}</option>
              {teams.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-3 size-4" />
          </label>
          <label className="relative min-w-0 max-tablet-portrait:col-span-full">
            <span className="sr-only">{labels.phaseFilter}</span>
            <select className={selectStyle} value={selection.phase ?? ""}
              onChange={(event) => changePhase(phases.find((phase) => phase === event.target.value))}>
              <option value="">{labels.allPhases}</option>
              {phases.map((phase) => <option key={phase} value={phase}>{labels.phases[phase]}</option>)}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-3 size-4" />
          </label>
        </div>
        <div role="group" aria-label={labels.competition} className="grid w-full grid-cols-4 gap-1 rounded-card border border-border bg-surface p-1 tablet-portrait:w-auto">
          {competitions.map((competition) => (
            <Button
              key={competition} disabled={selection.phase === "all-star"} size="sm" aria-pressed={selection.competition === competition}
              aria-label={competition === "INT" ? labels.interleague : undefined}
              variant={selection.competition === competition ? "primary" : "ghost"}
              data-theme={competition === "APL" ? "apl" : competition === "ACL" ? "acl" : "apba"}
              className={`min-w-0 tablet-portrait:min-w-17 aria-pressed:inset-ring-1 aria-pressed:inset-ring-primary-foreground/45 ${competition === "INT" ? "aria-pressed:text-apba-gold" : ""}`}
              onClick={() => change({ competition })}
            >
              {competition === "ALL" ? labels.all : competition}
            </Button>
          ))}
        </div>
      </div>
      <GamesDateNavigation
        season={season} date={selection.date} dates={dates} locale={locale}
        onDate={(date) => change({ date })}
        onToday={() => change({ seasonId: currentSeasonId, phase: undefined, competition: "ALL", date: APBA_MOCK_CLOCK.currentDate })}
      />
      {pending && <p role="status" className="sr-only">{labels.loading}</p>}
    </div>
  );
}
