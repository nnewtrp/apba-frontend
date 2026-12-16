import { selectTeamAssetV19 } from "@/libs/team-logos/selection.mjs";
import type { TeamId } from "@/types/team";
import { getTeamColorPalette, getTeamTextColorOnWhite } from "@/utils/team-colors";

function getPortraitWatermark(slug: TeamId): string | undefined {
  try {
    return selectTeamAssetV19(slug, "alternate", "gray", 256, 2).asset.src;
  } catch {
    // Portraits still have their neutral background when the alternate art is unavailable.
    return undefined;
  }
}

export function getRosterBranding(slug: TeamId) {
  return {
    watermark: getPortraitWatermark(slug),
    numberColor: getTeamTextColorOnWhite(getTeamColorPalette(slug).primary.hex),
  };
}
