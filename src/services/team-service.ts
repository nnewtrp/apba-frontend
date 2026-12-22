import { getOriginalMinimalTeamAsset } from "@/libs/team-logos/selection.mjs";
import type { Team, TeamProfile } from "@/types/team";
import { getTeamColorPalette, isTeamId } from "@/utils/team-colors";
import teamDetails from "../../mocks/team-details.json";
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
  return [...teamRecords].map(resolveTeam);
}

export function getArenaLocation(venue: string) {
  return teamDetails.find(({ arena }) => arena.name === venue)?.arena.location;
}

export async function getTeamProfileBySlug(slug: string): Promise<TeamProfile | undefined> {
  const record = teamRecords.find((team) => team.slug === slug);
  if (!record) return undefined;

  const details = teamDetails.find((team) => team.slug === slug);
  if (!details) throw new Error(`Missing team details for ${slug}`);

  return { ...details, ...resolveTeam(record) };
}
