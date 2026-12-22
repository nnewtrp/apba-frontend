import { Wrench } from "lucide-react";
import { PageStatusLayout } from "./page-status-layout";

export function MaintenancePage({ pageName }: { pageName: string }) {
  return (
    <PageStatusLayout
      status="maintenance"
      visual={<Wrench className="page-status-icon" strokeWidth={1.5} />}
      eyebrow="GETTING GAME READY"
      heading="PAGE UNDER MAINTENANCE"
      pageName={pageName}
      description="We're working on this page to bring you a better APBA experience. Stay tuned."
      primaryAction={{ href: "/", label: "Return Home" }}
    />
  );
}
