import type { TeamProfile } from "@/types/team";
import { TeamIdentityColors } from "./team-identity-colors";
import { TeamUniformCollection } from "./team-uniform-collection";
import { TeamVisualIdentity } from "./team-visual-identity";

function TeamStory({ description, foundedYear }: Pick<TeamProfile, "description" | "foundedYear">) {
  return (
    <section aria-labelledby="team-story" className="space-y-3 rounded-card border border-border bg-card p-4 text-card-foreground shadow-xs tablet-portrait:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="team-story" className="font-bold uppercase">Our Story</h2>
        {foundedYear != null && (
          <p className="text-body-sm text-muted-foreground">
            Founded <span className="ms-1 font-heading text-heading-5 font-bold text-card-foreground">{foundedYear}</span>
          </p>
        )}
      </div>
      {description && <p className="leading-relaxed text-muted-foreground">{description}</p>}
    </section>
  );
}

export function TeamIdentity({ team }: { team: TeamProfile }) {
  return (
    <div className="@container space-y-7 tablet-portrait:space-y-9 [&_h2]:border-s-4 [&_h2]:border-team-primary [&_h2]:ps-3">
      <TeamStory description={team.description} foundedYear={team.foundedYear} />
      <TeamVisualIdentity slug={team.slug} name={team.name} />
      <TeamIdentityColors colors={team.colors} />
      <TeamUniformCollection team={team} />
    </div>
  );
}
