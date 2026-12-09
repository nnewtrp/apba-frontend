import type { ComponentPropsWithoutRef } from "react";
import type { TeamId } from "@/types/team";
import { getTeamThemeVariables } from "@/utils/team-colors";

type TeamThemeProps = ComponentPropsWithoutRef<"div"> & {
  team: TeamId;
};

export function TeamTheme({ team, style, ...props }: TeamThemeProps) {
  const scopedStyle = { ...style, ...getTeamThemeVariables(team) };

  return <div {...props} data-team={team} style={scopedStyle} />;
}
