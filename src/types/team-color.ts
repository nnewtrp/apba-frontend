export type TeamColorRole = "primary" | "secondary" | "accent" | "alternate" | "supplemental";

export type BrandColor = Readonly<{
  name: string;
  hex: `#${string}`;
}>;

export type TeamColorPalette = Readonly<Record<TeamColorRole, BrandColor>>;

export type TeamThemeVariables = {
  readonly [Role in TeamColorRole as `--team-${Role}`]: BrandColor["hex"];
} & {
  readonly [Role in TeamColorRole as `--team-on-${Role}`]: "#000000" | "#FFFFFF";
};
