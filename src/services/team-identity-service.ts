import { getOriginalTeamAsset, selectTeamAssetV19 } from "@/libs/team-logos/selection.mjs";
import type { TeamId } from "@/types/team";
import jerseys from "../../mocks/team-jerseys.json";

export const uniformEditions = ["association", "icon", "statement", "city"] as const;

export interface TeamUniform {
  readonly edition: string;
  readonly colors: {
    readonly primary: string;
    readonly secondary1: string;
    readonly secondary2: string;
    readonly lettering: string;
  };
  readonly image: string | null;
  readonly signatureInspiration?: string;
}

export function getTeamUniforms(slug: TeamId): TeamUniform[] {
  return jerseys.filter(({ teamSlug }) => teamSlug === slug);
}

type Mark = "traditional" | "minimal" | "alternate" | "nickname";

export function getIdentityMark(slug: TeamId, type: Mark, width: number) {
  try {
    return selectTeamAssetV19(slug, type, "white", width, 2).asset.src;
  } catch {
    return undefined;
  }
}

export function getShowcaseLogo(slug: TeamId, type: Exclude<Mark, "nickname">) {
  if (type !== "traditional") {
    const original = getOriginalTeamAsset(slug, type, 400);
    if (original) return original.src;
  }
  return getIdentityMark(slug, type, 200);
}
