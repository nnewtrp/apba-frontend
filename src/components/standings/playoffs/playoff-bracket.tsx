"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { Button } from "@/components/foundations/button";
import type { BracketSeries, ConferenceBracket, PlayoffBracketData } from "@/types/playoffs";
import type { ConferenceCode } from "@/types/regular-season";
import { PlayoffSeriesCard, type OpenSeries } from "./playoff-series-card";
import { PlayoffSeriesDetails } from "./playoff-series-details";
import styles from "./playoff-bracket.module.css";

const themes = { APL: "apl", ACL: "acl", APBA: "apba" } as const;
type Region = keyof typeof themes;

function RegionHeader({ code }: { code: Region }) {
  return (
    <h2 className="flex h-13 items-center justify-center gap-3 bg-primary text-heading-4 font-bold text-primary-foreground">
      {code === "APBA" ? (
        <span className="flex items-center gap-1.5">
          <BrandLogo variant="symbol" tone="white-accent" size="sm" alt="" className="w-8" />
          <BrandLogo variant="wordmark" tone="white-accent" size="sm" alt="APBA" className="w-26" />
        </span>
      ) : (
        <>
          <BrandLogo brand={themes[code]} variant="compact" tone="white" size="sm" alt="" />
          {code} Conference
        </>
      )}
    </h2>
  );
}

function PlayoffRound({ series, onOpen, connector, children }: {
  series: BracketSeries[];
  onOpen: OpenSeries;
  connector?: "straight" | "shared" | "converging" | "final";
  children?: React.ReactNode;
}) {
  return (
    <section className={styles.round}>
      <div className={styles.heading}>
        <h3 className="text-heading-5 leading-tight font-bold">{series[0].label}</h3>
        <p className="text-caption font-medium text-muted-foreground">Best of {series[0].bestOf}</p>
      </div>
      <div className={styles.lane}>
        {series.map((card) => <PlayoffSeriesCard key={card.seriesId} series={card} onOpen={onOpen} />)}
        {connector && <span aria-hidden className={styles.connector} data-connection={connector} />}
        {children}
      </div>
    </section>
  );
}

function ConferenceRounds({ code, rounds, onOpen, active }: {
  code: ConferenceCode;
  rounds: ConferenceBracket;
  onOpen: OpenSeries;
  active: boolean;
}) {
  const reseeding = rounds.semifinals.some((series) => series.sources.length > 1);
  return (
    <section data-theme={themes[code]} data-active={active} className={styles.region}>
      <RegionHeader code={code} />
      <div className={styles.rounds}>
        <PlayoffRound series={rounds.wildcards} connector={reseeding ? "shared" : "straight"} onOpen={onOpen} />
        <PlayoffRound series={rounds.semifinals} connector="converging" onOpen={onOpen} />
        <PlayoffRound series={[rounds.final]} connector="final" onOpen={onOpen} />
      </div>
    </section>
  );
}

function PlayoffChampion({ seasonId, champion }: Pick<PlayoffBracketData, "seasonId" | "champion">) {
  return (
    <div className={`${styles.champion} rounded-card border px-3 py-3 text-center ${champion
      ? "border-apba-gold bg-accent-soft text-apba-navy"
      : "border-border bg-surface-muted text-muted-foreground"}`}>
      <h3 className="font-promo text-heading-5 uppercase">{seasonId} ASEAN Champion</h3>
      {champion ? (
        <>
          <Link href={`/teams/${champion.team.slug}`} className="block text-body-sm font-bold hover:underline focus-visible:outline-2">
            <Image {...champion.team.logos.minimal} unoptimized alt="" className="mx-auto my-1 size-14 object-contain" />
            {champion.team.name}
          </Link>
          <p className="mt-0.5 text-caption">Won the ASEAN Finals {champion.result}</p>
        </>
      ) : <p className="mt-2 text-body-sm">To be determined</p>}
    </div>
  );
}

export function PlayoffBracket({ bracket }: { bracket: PlayoffBracketData }) {
  const [region, setRegion] = useState<Region>("APL");
  const [selected, setSelected] = useState<BracketSeries | null>(null);
  return (
    <>
      <div role="group" aria-label="Bracket view" className="grid grid-cols-[1fr_1fr_1.6fr] gap-1 rounded-card border border-border bg-surface p-1 tablet-portrait:hidden">
        {(["APL", "ACL", "APBA"] as const).map((code) => (
          <Button
            key={code} size="sm" variant={region === code ? "primary" : "ghost"} aria-pressed={region === code}
            onClick={() => setRegion(code)} className="min-w-0 px-1"
          >
            {code === "APBA" ? "ASEAN Finals" : code}
          </Button>
        ))}
      </div>
      <div className={styles.bracket} data-planning={!bracket.champion}>
        {(["APL", "ACL"] as const).map((code) => (
          <ConferenceRounds key={code} code={code} rounds={bracket[code]} active={region === code} onOpen={setSelected} />
        ))}
        <section data-theme="apba" data-active={region === "APBA"} className={styles.region}>
          <RegionHeader code="APBA" />
          <PlayoffRound series={[bracket.final]} onOpen={setSelected}>
            <PlayoffChampion seasonId={bracket.seasonId} champion={bracket.champion} />
          </PlayoffRound>
        </section>
      </div>
      {selected && <PlayoffSeriesDetails series={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
