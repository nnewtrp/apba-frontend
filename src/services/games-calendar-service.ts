import "server-only";
import { getGames } from "@/services/game-service";
import type { GamesSelection } from "@/utils/games";

export async function getGamesForDate({ seasonId, teamId, competition, phase, date }: GamesSelection) {
  const fixtures = await getGames({
    seasonId, teamId, phase, category: competition === "ALL" ? undefined : competition,
  });
  // The schedule groups venue-local dates while preserving the service's UTC order within a day.
  const dates = [...new Set(fixtures.map((game) => game.localDate))].sort();
  return {
    games: fixtures.filter((game) => game.localDate === date), dates,
    previous: dates.findLast((day) => day < date),
    next: dates.find((day) => day > date),
  };
}
