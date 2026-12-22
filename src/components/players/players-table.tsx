import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CountryFlag } from "@/components/foundations/country-flag";
import { basketballPositions } from "@/constants/basketball-positions";
import { playerColumns, type DirectoryPlayer, type PlayerSort } from "@/utils/player-directory";
import { CaptainBadge } from "./captain-badge";
import { PlayerPortrait } from "./player-portrait";

type PlayersTableProps = {
  players: readonly DirectoryPlayer[];
  sort: PlayerSort;
  onSort: (sort: PlayerSort) => void;
};

function PlayersTableHeader({ sort, onSort }: Omit<PlayersTableProps, "players">) {
  return (
    <thead className="bg-apba-navy text-neutral-white max-tablet-portrait:sr-only">
      <tr className="text-xs tablet-landscape:text-sm">
        <th scope="col" className="px-2 text-center desktop:px-5">No.</th>
        {playerColumns.map(({ key, label }) => {
          const active = key === sort.key;
          const ascending = active && sort.direction === "ascending";
          const Icon = active ? (ascending ? ArrowUp : ArrowDown) : ArrowUpDown;
          const numeric = key === "age" || key === "heightCm" || key === "weightKg";

          return (
            <th key={key} scope="col" aria-sort={active ? sort.direction : undefined}>
              <span className="tablet-portrait:hidden">{label}</span>
              <button
                type="button"
                className={`hidden min-h-12 w-full cursor-pointer items-center gap-1 px-1.5 font-semibold hover:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-apba-gold tablet-portrait:flex tablet-landscape:px-3 desktop:px-5 ${numeric ? "justify-end" : ""}`}
                onClick={() => onSort({ key, direction: ascending ? "descending" : "ascending" })}
              >
                {label}
                <Icon aria-hidden="true" className={`size-3.5 ${active ? "text-apba-gold" : "opacity-70"}`} />
              </button>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

function PlayerRow({ player }: { player: DirectoryPlayer }) {
  const { team, primaryPosition, secondaryPosition } = player;

  return (
    <tr className="grid grid-cols-6 items-center gap-y-2 p-3 hover:bg-neutral-ice-white tablet-portrait:table-row tablet-portrait:[&>td]:px-1.5 tablet-portrait:[&>td]:py-3 tablet-landscape:[&>td]:px-3 desktop:[&>td]:px-5">
      <td className="col-start-6 row-start-1 text-right font-promo text-2xl leading-none tablet-portrait:text-center" style={{ color: team.numberColor }}>
        <span className="tablet-portrait:hidden">#</span>{player.jerseyNumber}
      </td>
      <td className="col-span-5 row-start-1">
        <div className="flex items-center gap-2.5">
          <PlayerPortrait name={player.fullName} portrait={player.portrait} thumbnail />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-heading text-heading-5 font-bold wrap-anywhere">{player.fullName}</span>
            {player.captain && <CaptainBadge />}
          </div>
        </div>
      </td>
      <td className="col-span-full">
        <Link
          href={`/teams/${team.slug}`}
          className="inline-flex items-center gap-2 rounded-sm align-middle font-medium text-apba-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Image {...team.logo} unoptimized alt="" className="size-6 shrink-0 object-contain tablet-landscape:size-8" />
          {team.name}
        </Link>
      </td>
      <td className="col-span-2 whitespace-nowrap">
        <abbr className="font-semibold no-underline" title={basketballPositions[primaryPosition]}>{primaryPosition}</abbr>
        {secondaryPosition && (
          <span className="text-neutral-grey"> / <abbr className="no-underline" title={basketballPositions[secondaryPosition]}>{secondaryPosition}</abbr></span>
        )}
      </td>
      <td className="col-span-4 text-right tablet-portrait:text-left tablet-portrait:[&_span]:wrap-normal">
        <CountryFlag countryCode={player.nationalityCode} countryName={player.nationality} />
      </td>
      <td className="col-span-2 tablet-portrait:text-right"><span className="text-neutral-grey tablet-portrait:hidden">Age </span>{player.age ?? "—"}</td>
      <td className="col-span-2 text-center whitespace-nowrap tablet-portrait:text-right">{player.heightCm} cm</td>
      <td className="col-span-2 text-right whitespace-nowrap">{player.weightKg} kg</td>
    </tr>
  );
}

export function PlayersTable({ players, sort, onSort }: PlayersTableProps) {
  return (
    <div className="overflow-hidden rounded-card border border-neutral-light-grey bg-neutral-white text-neutral-charcoal shadow-xs">
      <table aria-label="APBA players" className="block w-full text-left text-sm tabular-nums tablet-portrait:table tablet-portrait:text-xs tablet-landscape:text-sm">
        <PlayersTableHeader sort={sort} onSort={onSort} />
        <tbody className="block divide-y divide-neutral-light-grey tablet-portrait:table-row-group">
          {players.map((player) => <PlayerRow key={player.playerId} player={player} />)}
        </tbody>
      </table>
    </div>
  );
}
