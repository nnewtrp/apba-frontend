import Image from "next/image";
import Link from "next/link";
import type { TeamId } from "@/types/team";
import type { OverviewNewsArticle } from "@/types/team-overview";
import { OverviewSection, overviewLink } from "./overview-section";

const publicationDate = new Intl.DateTimeFormat("en", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export function TeamLatestNews({ slug, articles }: { slug: TeamId; articles: readonly OverviewNewsArticle[] }) {
  return (
    <OverviewSection id="latest-news" title="Latest News" action={{ href: `/teams/${slug}/news`, label: "View news" }}>
      {articles.length > 0 ? (
        <ul className="divide-y divide-border">
          {articles.map((article) => (
            <li key={article.href} className="flex items-start gap-3 py-3">
              {article.thumbnail &&
                <Image {...article.thumbnail} alt="" unoptimized className="aspect-video w-20 shrink-0 rounded-sm object-cover tablet-portrait:w-28" />}
              <div className="min-w-0">
                <Link href={article.href} className={`${overviewLink} wrap-anywhere`}>{article.headline}</Link>
                <p className="text-caption text-muted-foreground">
                  {article.category} · <time dateTime={article.publishedAt}>
                    {publicationDate.format(new Date(article.publishedAt))}
                  </time>
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-body-sm text-muted-foreground">No published team news yet.</p>}
    </OverviewSection>
  );
}
