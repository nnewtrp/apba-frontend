import { respond } from "@/app/api/_shared";
import { parseGameFilters } from "@/schemas/season-filters";
import { gameMetadata, getGames } from "@/services/game-service";

export async function GET(request: Request) {
  return respond(request, ["seasonId", "teamId", "category", "phase", "status", "round", "date", "from", "to"],
    async (query) => ({ ...gameMetadata, games: await getGames(parseGameFilters(query)) }),
  );
}
