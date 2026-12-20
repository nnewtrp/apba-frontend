import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/foundations/button";
import { IconButton } from "@/components/foundations/icon-button";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { boundDate, formatCalendarDate, getDateStrip, shiftDate, type GamesSeason } from "@/utils/games";
import { gamesLabels, type GamesLocale } from "./labels";

type DateNavigationProps = {
  season: GamesSeason;
  date: string;
  dates: readonly string[];
  locale: GamesLocale;
  onDate: (date: string) => void;
  onToday: () => void;
};

function CalendarPicker({ season, date, dates, locale, onDate }: Omit<DateNavigationProps, "onToday">) {
  const labels = gamesLabels[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(date.slice(0, 7));
  const first = `${month}-01`;
  const firstDay = new Date(first).getUTCDay();
  const previous = shiftDate(first, -1).slice(0, 7);
  const next = shiftDate(first, 31).slice(0, 7);
  const count = new Date(shiftDate(`${next}-01`, -1)).getUTCDate();
  const heading = { month: "long", year: "numeric" } as const;

  return (
    <>
      <button
        type="button" aria-haspopup="dialog" aria-label={`${labels.selectDate}, ${formatCalendarDate(date, locale, heading)}`}
        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm font-heading text-heading-5 font-bold hover:underline focus-visible:outline-2 tablet-portrait:text-heading-4"
        onClick={() => {
          setMonth(date.slice(0, 7));
          dialog.current?.showModal();
        }}
      >
        <CalendarDays aria-hidden className="size-5" />
        <span className="min-[23rem]:hidden">{formatCalendarDate(date, locale, { ...heading, month: "short" })}</span>
        <span className="max-[23rem]:hidden">{formatCalendarDate(date, locale, heading)}</span>
        <ChevronDown aria-hidden className="size-4 max-[23rem]:hidden" />
      </button>
      <dialog ref={dialog} aria-label={labels.selectDate} className="fixed inset-0 m-auto w-88 max-w-[calc(100%-1.5rem)] rounded-card bg-surface p-3 text-foreground shadow-xl backdrop:bg-neutral-midnight-navy/50">
        <div className="mb-2 flex items-center justify-between border-b border-border pb-2 pl-2">
          <h3 className="font-bold">{labels.selectDate}</h3>
          <IconButton size="sm" variant="ghost" aria-label={labels.close} onClick={() => dialog.current?.close()}><X /></IconButton>
        </div>
        <div className="flex items-center justify-between">
          <IconButton size="sm" variant="ghost" aria-label={labels.previousMonth}
            disabled={previous < season.startDate.slice(0, 7)} onClick={() => setMonth(previous)}><ChevronLeft /></IconButton>
          <p aria-live="polite" className="font-semibold">{formatCalendarDate(first, locale, heading)}</p>
          <IconButton size="sm" variant="ghost" aria-label={labels.nextMonth}
            disabled={next > season.endDate.slice(0, 7)} onClick={() => setMonth(next)}><ChevronRight /></IconButton>
        </div>
        <div className="grid grid-cols-7 text-center text-body-sm tabular-nums">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="py-2 text-caption font-semibold text-muted-foreground">
              {formatCalendarDate(shiftDate(first, index - firstDay), locale, { weekday: "short" })}
            </span>
          ))}
          {Array.from({ length: count }, (_, index) => {
            const day = shiftDate(first, index);
            return (
              <button
                key={day} type="button" aria-pressed={day === date}
                aria-label={formatCalendarDate(day, locale, { dateStyle: "full" })}
                disabled={day < season.startDate || day > season.endDate}
                style={index === 0 ? { gridColumnStart: firstDay + 1 } : undefined}
                onClick={() => { dialog.current?.close(); onDate(day); }}
                className="relative h-10 cursor-pointer rounded-default hover:bg-muted focus-visible:outline-2 disabled:cursor-default disabled:opacity-35 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {index + 1}
                {dates.includes(day) && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />}
              </button>
            );
          })}
        </div>
      </dialog>
    </>
  );
}

export function GamesDateNavigation({ season, date, dates, locale, onDate, onToday }: DateNavigationProps) {
  const labels = gamesLabels[locale];
  return (
    <section aria-label={labels.selectDate} className="rounded-card border border-border bg-surface p-2 shadow-xs tablet-portrait:p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1 pl-1 tablet-portrait:pl-3">
        <CalendarPicker season={season} date={date} dates={dates} locale={locale} onDate={onDate} />
        <div className="flex items-center gap-1">
          <IconButton size="sm" variant="ghost" aria-label={labels.previousWeek} disabled={date === season.startDate}
            onClick={() => onDate(boundDate(shiftDate(date, -7), season))}><ChevronLeft /></IconButton>
          <Button size="sm" variant="ghost" className="border-border max-[23rem]:px-2" onClick={onToday}>{labels.today}</Button>
          <IconButton size="sm" variant="ghost" aria-label={labels.nextWeek} disabled={date === season.endDate}
            onClick={() => onDate(boundDate(shiftDate(date, 7), season))}><ChevronRight /></IconButton>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-0.5 border-t border-border pt-2 tablet-portrait:gap-2">
        {getDateStrip(date, season).map((day) => {
          const selected = day === date;
          const hasGames = dates.includes(day);
          return (
            <button
              key={day} type="button" aria-pressed={selected}
              aria-current={day === APBA_MOCK_CLOCK.currentDate ? "date" : undefined}
              aria-label={[formatCalendarDate(day, locale, { dateStyle: "full" }), hasGames && labels.hasGames].filter(Boolean).join(", ")}
              onClick={() => onDate(day)}
              className={`flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-default py-2 focus-visible:outline-2 focus-visible:outline-offset-1 ${selected
                ? "bg-primary text-primary-foreground inset-ring-1 inset-ring-primary-foreground/40" : "hover:bg-muted"}`}
            >
              <span className={`text-[0.6875rem] font-semibold uppercase tablet-portrait:text-caption tablet-portrait:tracking-label ${selected ? "" : "text-muted-foreground"}`}>
                {formatCalendarDate(day, locale, { weekday: "short" })}
              </span>
              <span className="font-heading text-heading-3 font-bold leading-heading tabular-nums">{Number(day.slice(-2))}</span>
              <span aria-hidden className={`size-1.5 rounded-full ${hasGames ? selected ? "bg-apba-gold" : "bg-foreground" : ""}`} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
