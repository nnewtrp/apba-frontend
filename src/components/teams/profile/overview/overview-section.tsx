import Link from "next/link";
import type { ReactNode } from "react";

export const overviewCard = "min-w-0 rounded-card border border-border bg-card text-card-foreground shadow-xs";
export const overviewLink = "rounded-sm font-semibold underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type OverviewSectionProps = {
  id: string;
  lang?: string;
  title: string;
  action?: { href: string; label: string };
  children: ReactNode;
};

export function OverviewSection({ id, lang, title, action, children }: OverviewSectionProps) {
  return (
    <section aria-labelledby={id} lang={lang} className={`${overviewCard} p-4 tablet-portrait:p-5`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id={id} className="font-bold uppercase">{title}</h2>
        {action && (
          <Link href={action.href} className={`${overviewLink} text-body-sm text-muted-foreground`}>
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
