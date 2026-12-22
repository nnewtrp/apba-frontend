import { respond } from "@/app/api/_shared";
import { parseConference, parseTeamId, SeasonQueryError } from "@/schemas/season-filters";
import { getConferenceStandings, getStandings, getTeamStanding, standingsMetadata } from "@/services/standings-service";

export async function GET(request: Request) {
  return respond(request, ["seasonId", "conference", "teamId"], async ({ seasonId, conference, teamId }) => {
    if (teamId !== undefined) {
      const standing = await getTeamStanding(parseTeamId(teamId), seasonId);
      if (conference !== undefined && parseConference(conference) !== standing.conference) {
        throw new SeasonQueryError("Team is outside the requested conference", 404);
      }
      return { ...standingsMetadata, standing };
    }
    const standings = conference === undefined
      ? await getStandings(seasonId)
      : await getConferenceStandings(parseConference(conference), seasonId);
    return { ...standingsMetadata, standings };
  });
}
