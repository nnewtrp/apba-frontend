import en from "../../../messages/en.json";
import th from "../../../messages/th.json";
import { CopyTeamColor } from "@/components/teams/copy-team-color";
import { TeamTheme } from "@/components/teams/team-theme";
import type { TeamId } from "@/types/team";
import type { TeamColorRole } from "@/types/team-color";
import { getTeamColorPalette } from "@/utils/team-colors";

const catalogs = { en, th };

const paletteGroups = {
  core: ["primary", "secondary", "accent"],
  extended: ["alternate", "supplemental"],
} as const;

const swatchClasses = {
  primary: "bg-team-primary text-team-on-primary",
  secondary: "bg-team-secondary text-team-on-secondary",
  accent: "bg-team-accent text-team-on-accent",
  alternate: "bg-team-alternate text-team-on-alternate",
  supplemental: "bg-team-supplemental text-team-on-supplemental",
} satisfies Record<TeamColorRole, string>;

type TeamColorPaletteProps = {
  team: TeamId;
  locale?: keyof typeof catalogs;
  className?: string;
};

export function TeamColorPalette({ team, locale = "en", className }: TeamColorPaletteProps) {
  const palette = getTeamColorPalette(team);
  const labels = catalogs[locale].teamColorPalette;

  return (
    <TeamTheme team={team} lang={locale} className={className}>
      <div className="space-y-4">
        {(["core", "extended"] as const).map((group) => (
          <section key={group} className="space-y-2">
            <h4 className="font-semibold">{labels[group]}</h4>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-3">
              {paletteGroups[group].map((role) => {
                const { name, hex } = palette[role];

                return (
                  <li key={role} className="overflow-hidden rounded-card border border-border bg-card text-card-foreground">
                    <div className={`border-b border-border px-3 py-4 ${swatchClasses[role]}`}>
                      <code className="font-mono text-body-sm">{hex}</code>
                    </div>
                    <div className="space-y-2 p-3">
                      <div>
                        <p className="text-caption text-muted-foreground">{labels.roles[role]}</p>
                        <p lang="en" className="font-semibold">{name}</p>
                      </div>
                      <CopyTeamColor
                        hex={hex}
                        copy={labels.copy}
                        copied={labels.copied}
                        copyError={labels.copyError}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </TeamTheme>
  );
}
