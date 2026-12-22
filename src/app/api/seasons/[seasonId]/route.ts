import { respond } from "@/app/api/_shared";
import { getCurrentSeason, getSeasonById, seasonMetadata } from "@/services/season-service";

export async function GET(request: Request, context: RouteContext<"/api/seasons/[seasonId]">) {
  const { seasonId } = await context.params;
  return respond(request, [], async () => ({
    ...seasonMetadata,
    season: seasonId === "current" ? await getCurrentSeason() : await getSeasonById(seasonId),
  }));
}
