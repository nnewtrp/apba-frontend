"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/foundations/button";
import { IconButton } from "@/components/foundations/icon-button";
import { SectionHeader } from "./section-header";

const filters = [
  ["all", "All Games"], ["results", "Results"], ["upcoming", "Upcoming"],
] as const;
type Filter = (typeof filters)[number][0];

type CarouselProps = {
  views: Record<Filter, ReactNode[]>;
  scheduleHref: string;
};

export function GameCarousel({ views, scheduleHref }: CarouselProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [edges, setEdges] = useState({ start: true, end: false });
  const list = useRef<HTMLUListElement>(null);
  const cards = views[filter];

  useEffect(() => {
    const track = list.current;
    if (!track) return;
    const measure = () => {
      const { scrollLeft, scrollWidth, clientWidth } = track;
      const start = scrollLeft <= 1;
      const end = scrollLeft + clientWidth >= scrollWidth - 1;
      setEdges((prev) => prev.start === start && prev.end === end ? prev : { start, end });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    track.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, [filter]);

  function scrollGames(direction: number) {
    const track = list.current;
    if (!track || track.children.length < 2) return;
    const step = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
    track.scrollBy({ left: step * direction });
  }

  return (
    <section aria-labelledby="game-center">
      <SectionHeader id="game-center" title="Game Center" href={scheduleHref} action="View Full Schedule">
        <div className="order-last flex w-full flex-wrap items-center justify-between gap-1 min-[54rem]:contents">
          <div role="group" aria-label="Filter games" className="inline-flex rounded-card border border-border bg-surface p-1 max-[23rem]:p-0.5">
            {filters.map(([value, label]) => (
              <Button
                key={value} size="sm" variant={filter === value ? "primary" : "ghost"}
                aria-pressed={filter === value} aria-controls="home-games" onClick={() => setFilter(value)}
                className="px-1 text-caption min-[23rem]:px-2 sm:px-3 sm:text-body-sm"
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="ml-auto flex gap-1 max-[23rem]:gap-0.5 min-[54rem]:order-last min-[54rem]:ml-0">
            <IconButton size="sm" variant="ghost" aria-label="Previous games" aria-controls="home-games"
              className="border-border bg-card" disabled={!cards.length || edges.start} onClick={() => scrollGames(-1)}>
              <ChevronLeft />
            </IconButton>
            <IconButton size="sm" variant="ghost" aria-label="Next games" aria-controls="home-games"
              className="border-border bg-card" disabled={!cards.length || edges.end} onClick={() => scrollGames(1)}>
              <ChevronRight />
            </IconButton>
          </div>
        </div>
      </SectionHeader>
      <p role="status" className={cards.length ? "sr-only" : "text-body-sm text-muted-foreground"}>
        {cards.length ? `${filters.find(([value]) => value === filter)?.[1]}, ${cards.length} games shown` : "No games match this filter."}
      </p>
      <ul
        key={filter} id="home-games" ref={list} aria-label="Games"
        className="relative grid snap-x snap-mandatory auto-cols-[min(85%,18rem)] grid-flow-col gap-3 overflow-x-auto pb-1 [scrollbar-width:none] motion-safe:scroll-smooth tablet-portrait:auto-cols-[calc((100%-1.5rem)/3)] tablet-landscape:auto-cols-[calc((100%-2.25rem)/4)] desktop-lg:auto-cols-[calc((100%-3rem)/5)]"
      >
        {cards}
      </ul>
    </section>
  );
}
