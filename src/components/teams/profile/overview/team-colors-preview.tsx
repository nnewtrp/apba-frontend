import type { TeamId } from "@/types/team";
import type { TeamColorPalette, TeamColorRole } from "@/types/team-color";
import { OverviewSection } from "./overview-section";

const roles = ["primary", "secondary", "accent", "alternate", "supplemental"] as const satisfies readonly TeamColorRole[];

export function TeamColorsPreview({ slug, colors }: { slug: TeamId; colors: TeamColorPalette }) {
  return (
    <OverviewSection id="team-colors" title="Team Colors" action={{ href: `/teams/${slug}/identity`, label: "View identity" }}>
      <ul className="flex flex-wrap gap-3">
        {roles.map((role) => (
          <li key={role} className="w-17 min-w-0 text-caption font-medium text-muted-foreground">
            <span className="sr-only capitalize">{role}: </span>
            <span aria-hidden="true" className="mb-1 block h-8 rounded-sm border border-border" style={{ backgroundColor: colors[role].hex }} />
            <span className="wrap-anywhere">{colors[role].name}</span>
          </li>
        ))}
      </ul>
    </OverviewSection>
  );
}
