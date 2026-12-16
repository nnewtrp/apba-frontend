import { TeamBrandCard } from "@/components/teams/team-brand-card";
import { getIdentityMark, getShowcaseLogo } from "@/services/team-identity-service";
import type { Team } from "@/types/team";

const logos = [
  ["traditional", "Traditional Logo"],
  ["minimal", "Minimal Logo"],
  ["alternate", "Alternate Logo"],
] as const;

export function TeamVisualIdentity({ slug, name }: Pick<Team, "slug" | "name">) {
  return (
    <section aria-labelledby="team-visual-identity" className="space-y-4">
      <h2 id="team-visual-identity" className="font-bold uppercase">Official Visual Identity</h2>
      <div className="grid gap-4 @min-[36rem]:grid-cols-3">
        {logos.map(([type, label]) => (
          <TeamBrandCard key={type} name={name} label={label} src={getShowcaseLogo(slug, type)} />
        ))}
      </div>
      <TeamBrandCard
        wordmark
        name={name}
        label="Nickname Wordmark"
        src={getIdentityMark(slug, "nickname", 384)}
      />
    </section>
  );
}
