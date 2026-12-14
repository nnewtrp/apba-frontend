import { PageStatusLayout } from "./page-status-layout";

export function NotFoundPage() {
  return (
    <PageStatusLayout
      status="not-found"
      visual={<span className="page-status-number">404</span>}
      eyebrow="OUT OF BOUNDS"
      heading="PAGE NOT FOUND"
      description="The page you're looking for doesn't exist or may have been moved."
      primaryAction={{ href: "/", label: "Return Home" }}
      secondaryAction={{ href: "/teams", label: "Explore Teams" }}
    />
  );
}
