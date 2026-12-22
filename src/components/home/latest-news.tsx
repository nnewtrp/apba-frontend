import Image from "next/image";
import Link from "next/link";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import type { OverviewNewsArticle } from "@/types/team-overview";
import { SectionHeader } from "./section-header";

const publicationDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: APBA_MOCK_CLOCK.timeZone,
});

export function HomeLatestNews({ articles }: { articles: readonly OverviewNewsArticle[] }) {
  if (!articles.length) return null;
  return (
    <section aria-labelledby="home-news" className="min-w-0">
      <SectionHeader id="home-news" title="Latest News" href="/news" action="View All News" />
      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
        {articles.map(({ href, headline, publishedAt, thumbnail, category }, index) => (
          <li key={href}>
            <Link href={href} className={`group flex gap-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${index ? "items-center p-3" : "flex-col pb-4"}`}>
              {thumbnail && (
                <Image {...thumbnail} alt="" sizes={index ? "96px" : "(min-width: 1200px) 40vw, 100vw"}
                  className={`object-cover ${index ? "aspect-video w-24 shrink-0 rounded-sm" : "aspect-[5/2] w-full"}`} />
              )}
              <div className={index ? "min-w-0" : "px-4"}>
                <p className="text-caption font-medium text-muted-foreground">
                  {category && <>{category} · </>}<time dateTime={publishedAt}>{publicationDate.format(new Date(publishedAt))}</time>
                </p>
                <h3 className={`font-bold wrap-anywhere group-hover:underline ${index ? "text-heading-5" : "text-heading-3"}`}>{headline}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
