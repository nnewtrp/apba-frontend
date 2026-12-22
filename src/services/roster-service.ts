import type { MasterRoster } from "@/types/roster";
import roster from "../../mocks/roster.json";

const { players, teams, headCoaches, referenceDate } = roster as MasterRoster;
const playersById = new Map(players.map((player) => [player.playerId, player]));

export function getPlayerById(playerId: string) {
  return playersById.get(playerId);
}

export function getTeamRoster(teamSlug: string) {
  return players.filter((player) => player.teamSlug === teamSlug)
    .sort((first, second) => first.jerseyNumber - second.jerseyNumber);
}

export function getTeamPinnedPlayers(teamSlug: string) {
  const team = teams.find(({ slug }) => slug === teamSlug);

  return (team?.pinnedPlayerIds ?? []).flatMap((id) => {
    const player = getPlayerById(id);
    return player?.teamSlug === teamSlug ? [player] : [];
  });
}

export function getTeamHeadCoach(teamSlug: string) {
  return headCoaches.find((coach) => coach.teamSlug === teamSlug);
}

export function getRosterAge(dateOfBirth: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || !Number.isFinite(Date.parse(dateOfBirth))
    || dateOfBirth > referenceDate) return null;

  const years = Number(referenceDate.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  return dateOfBirth.slice(5) > referenceDate.slice(5) ? years - 1 : years;
}
