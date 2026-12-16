import { TeamColorSwatch } from "@/components/teams/team-color-swatch";
import type { TeamColorPalette } from "@/types/team-color";
import en from "../../../../../messages/en.json";

const labels = en.teamColorPalette;
const groups = [
  { title: labels.core, roles: ["primary", "secondary", "accent"], columns: "@min-[36rem]:grid-cols-3" },
  { title: labels.extended, roles: ["alternate", "supplemental"], columns: "grid-cols-2" },
] as const;

export function TeamIdentityColors({ colors }: { colors: TeamColorPalette }) {
  return (
    <section aria-labelledby="official-team-colors" className="space-y-4">
      <h2 id="official-team-colors" className="font-bold uppercase">Official Team Colors</h2>
      {groups.map(({ title, roles, columns }) => (
        <div key={title}>
          <h3 className="mb-3 text-heading-4 font-semibold">{title}</h3>
          <ul className={`grid gap-3 tablet-portrait:gap-4 ${columns}`}>
            {roles.map((role) => <TeamColorSwatch key={role} role={labels.roles[role]} color={colors[role]} />)}
          </ul>
        </div>
      ))}
    </section>
  );
}
