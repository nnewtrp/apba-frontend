import { respond } from "@/app/api/_shared";
import { gameMetadata, getGameById } from "@/services/game-service";

export async function GET(request: Request, context: RouteContext<"/api/games/[gameId]">) {
  const { gameId } = await context.params;
  return respond(request, [], async () => ({ ...gameMetadata, game: await getGameById(gameId) }));
}
