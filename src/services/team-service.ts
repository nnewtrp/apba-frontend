import { getOriginalMinimalTeamAsset } from "@/libs/team-logos/selection.mjs";
import type { Team } from "@/types/team";
import { getTeamColorPalette, isTeamId } from "@/utils/team-colors";
import teamRecords from "../../mocks/teams.json";

function resolveTeam(record: (typeof teamRecords)[number]): Team {
  const { slug, conference } = record;

  if (!isTeamId(slug)) {
    throw new Error(`Unknown team slug: ${slug}`);
  }

  if (conference !== "apl" && conference !== "acl") {
    throw new Error(`Unknown conference for ${slug}: ${conference}`);
  }

  return {
    ...record,
    slug,
    conference,
    id: slug,
    colors: getTeamColorPalette(slug),
    logos: { minimal: getOriginalMinimalTeamAsset(slug) },
  };
}

export async function getTeams(): Promise<readonly Team[]> {
  return [...teamRecords]
    .sort((first, second) => first.displayOrder - second.displayOrder)
    .map(resolveTeam);
}

export async function getTeamBySlug(slug: string): Promise<Team | undefined> {
  const record = teamRecords.find((team) => team.slug === slug);
  return record ? resolveTeam(record) : undefined;
}
