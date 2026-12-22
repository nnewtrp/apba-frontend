import { teamColors } from "@/constants/team-colors";
import type { TeamId } from "@/types/team";
import type { BrandColor, TeamColorPalette, TeamThemeVariables } from "@/types/team-color";

export function isTeamId(value: string): value is TeamId {
  return Object.hasOwn(teamColors, value);
}

export function getTeamColorPalette(team: TeamId): TeamColorPalette {
  if (!isTeamId(team)) {
    throw new Error(`Unknown APBA team identifier: ${team}`);
  }

  return teamColors[team];
}

function getLuminance(channels: number[]): number {
  const [red, green, blue] = channels.map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getRgb(hex: BrandColor["hex"]): number[] {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
}

export function getTeamTextColorOnWhite(hex: BrandColor["hex"]): BrandColor["hex"] {
  const original = getRgb(hex);
  const maxLuminance = 1.05 / 4.5 - 0.05;

  for (let percent = 100; percent > 0; percent--) {
    const adjusted = original.map((channel) => Math.round(channel * percent / 100));

    if (getLuminance(adjusted) <= maxLuminance) {
      return percent === 100
        ? hex
        : `#${adjusted.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    }
  }

  return "#000000";
}

function getForeground(hex: BrandColor["hex"]): "#000000" | "#FFFFFF" {
  const luminance = getLuminance(getRgb(hex));
  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);

  return blackContrast >= whiteContrast ? "#000000" : "#FFFFFF";
}

export function getTeamThemeVariables(team: TeamId): TeamThemeVariables {
  const { primary, secondary, accent, alternate, supplemental } = getTeamColorPalette(team);

  return {
    "--team-primary": primary.hex,
    "--team-secondary": secondary.hex,
    "--team-accent": accent.hex,
    "--team-alternate": alternate.hex,
    "--team-supplemental": supplemental.hex,
    "--team-on-primary": getForeground(primary.hex),
    "--team-on-secondary": getForeground(secondary.hex),
    "--team-on-accent": getForeground(accent.hex),
    "--team-on-alternate": getForeground(alternate.hex),
    "--team-on-supplemental": getForeground(supplemental.hex),
  };
}
