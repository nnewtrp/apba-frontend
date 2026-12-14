import Link from "next/link";
import type { ReactNode } from "react";

type Action = {
  href: string;
  label: string;
};

type PageStatusLayoutProps = {
  status: "not-found" | "maintenance";
  visual: ReactNode;
  eyebrow: string;
  heading: string;
  description: string;
  pageName?: string;
  primaryAction: Action;
  secondaryAction?: Action;
};

export function PageStatusLayout({
  status,
  visual,
  eyebrow,
  heading,
  description,
  pageName,
  primaryAction,
  secondaryAction,
}: PageStatusLayoutProps) {
  return (
    <main className="page-status" data-page-status={status}>
      <div className="page-status-court" aria-hidden="true" />
      <div className="page-status-content">
        <div className="page-status-visual" aria-hidden="true">{visual}</div>
        <p className="page-status-eyebrow">{eyebrow}</p>
        <h1 className="font-promo text-display-xl">{heading}</h1>
        {pageName && <p className="font-heading text-heading-3 font-bold">{pageName}</p>}
        <p className="page-status-description text-body-lg">{description}</p>
        <div className="page-status-actions">
          <Link className="hero-banner-cta" href={primaryAction.href}>{primaryAction.label}</Link>
          {secondaryAction && (
            <Link className="button" data-variant="secondary" href={secondaryAction.href}>
              {secondaryAction.label}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
