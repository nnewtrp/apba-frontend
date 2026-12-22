import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { gamesLabels } from "@/components/games/labels";
import { formatCalendarDate, formatTipoff, formatVenueZone, gamesHref } from "@/utils/games";
import type { HomeData } from "./home-data";

export function HomeSeasonalBanner({ event }: Pick<HomeData, "event">) {
  if (!event) return null;
  const { seasonId, localDate, tipoffAtUtc, venueTimeZone, phase } = event;
  return (
    <Link href={gamesHref({ seasonId, date: localDate, phase, competition: "ALL" })}
      className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card bg-primary px-6 py-5 text-primary-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <h2 className="font-bold uppercase text-apba-gold">{gamesLabels.en.phases[phase]}</h2>
      <time dateTime={tipoffAtUtc} className="text-body-sm font-semibold tabular-nums">
        {formatCalendarDate(localDate, "en", { dateStyle: "long" })} · {formatTipoff(tipoffAtUtc, "en", venueTimeZone)} {formatVenueZone(tipoffAtUtc, "en", venueTimeZone)}
      </time>
      <span>{event.venue}</span>
      <ArrowRight className="ml-auto text-apba-gold" aria-hidden />
    </Link>
  );
}
