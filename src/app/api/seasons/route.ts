import { respond } from "@/app/api/_shared";
import { getSeasons, seasonMetadata } from "@/services/season-service";

export async function GET(request: Request) {
  return respond(request, [], async () => ({ ...seasonMetadata, seasons: await getSeasons() }));
}
