import "server-only";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { getGames } from "@/services/game-service";
import type { Game } from "@/types/regular-season";
import type { GamesSelection } from "@/utils/games";

export async function getGamesForDate(
  { seasonId, teamId, competition, date }: GamesSelection,
  timeZone: string = APBA_MOCK_CLOCK.timeZone,
) {
  const fixtures = await getGames({
    seasonId, teamId, category: competition === "ALL" ? undefined : competition,
  });
  // The shared games API's date filter is venue-local. Group the UTC instants in the viewer's zone here.
  const calendar = new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const available = new Set<string>();
  const games: Game[] = [];
  for (const game of fixtures) {
    const day = calendar.format(new Date(game.tipoffAtUtc));
    available.add(day);
    if (day === date) games.push(game);
  }
  const dates = [...available].sort();
  return {
    games, dates,
    previous: dates.findLast((day) => day < date),
    next: dates.find((day) => day > date),
  };
}
