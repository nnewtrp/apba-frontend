"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef } from "react";
import { Container } from "@/components/foundations/container";
import { teamProfileTabs } from "@/constants/team-profile-tabs";
import type { TeamProfile } from "@/types/team";

type TeamProfileTabsProps = {
  slug: TeamProfile["slug"];
  activeColor: TeamProfile["colors"]["primary"]["hex"];
};

export function TeamProfileTabs({ slug, activeColor }: TeamProfileTabsProps) {
  const activeSegment = useSelectedLayoutSegment();
  const scroller = useRef<HTMLUListElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = activeLink.current;
    const list = scroller.current;
    if (!link || !list) return;

    const keepActiveTabVisible = () => {
      const tab = link.getBoundingClientRect();
      const viewport = list.getBoundingClientRect();

      if (tab.right > viewport.right) {
        list.scrollLeft += tab.right - viewport.right;
      } else if (tab.left < viewport.left) {
        list.scrollLeft += tab.left - viewport.left;
      }
    };

    keepActiveTabVisible();
    const observer = new ResizeObserver(keepActiveTabVisible);
    observer.observe(list);
    observer.observe(link);
    return () => observer.disconnect();
  }, [activeSegment, slug]);

  return (
    <nav aria-label="Team profile" className="border-b border-border bg-neutral-white">
      <Container>
        <ul ref={scroller} className="flex gap-1 overflow-x-auto px-1 tablet-portrait:gap-3">
          {teamProfileTabs.map(({ segment, label }) => {
            const active = activeSegment === segment;

            return (
              <li key={label} className="shrink-0">
                <Link
                  href={segment ? `/teams/${slug}/${segment}` : `/teams/${slug}`}
                  ref={active ? activeLink : undefined}
                  aria-current={active ? "page" : undefined}
                  style={active ? { color: activeColor } : undefined}
                  className="block whitespace-nowrap border-b-2 border-transparent px-3 py-4 text-sm font-semibold text-neutral-grey hover:bg-neutral-ice-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-apba-navy aria-[current=page]:border-current tablet-portrait:px-4"
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </nav>
  );
}
