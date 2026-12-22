import { TeamUniformCard } from "@/components/teams/team-uniform-card";
import { getTeamUniforms, uniformEditions } from "@/services/team-identity-service";
import type { Team } from "@/types/team";

export function TeamUniformCollection({ team }: { team: Team }) {
  const uniforms = getTeamUniforms(team.slug);
  const inspiration = uniforms.find((uniform) => uniform.signatureInspiration)?.signatureInspiration;

  return (
    <section aria-labelledby="team-uniforms">
      <h2 id="team-uniforms" className="font-bold uppercase">Uniform Collection</h2>
      <p className="mt-1 text-body-sm text-muted-foreground">Uniform color previews. Official designs to be revealed.</p>
      {inspiration && <p className="mt-2">{inspiration}</p>}
      <ul className="mt-4 grid gap-3 @min-[18rem]:grid-cols-2 @min-[56rem]:grid-cols-4 tablet-portrait:gap-4">
        {uniformEditions.map((edition) => {
          const uniform = uniforms.find((item) => item.edition === edition);
          if (!uniform) return <li key={edition} className="capitalize">{edition} unavailable</li>;

          return (
            <li key={edition} className="min-w-0">
              <TeamUniformCard name={team.name} nickname={team.nickname} uniform={uniform} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
