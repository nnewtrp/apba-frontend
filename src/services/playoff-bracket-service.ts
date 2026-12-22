import "server-only";
import { getBracketSeries, getGameById } from "@/services/game-service";
import { resolveSeason } from "@/services/season-service";
import { getStandings } from "@/services/standings-service";
import { getTeamProfileBySlug } from "@/services/team-service";
import type { BracketSeries, BracketTeam, ConferenceBracket, PlayoffBracketData, SeriesGame, SeriesParticipant } from "@/types/playoffs";
import type { ConferenceCode, PlayoffGame } from "@/types/regular-season";
import { formatPlayoffStage } from "@/utils/games";

type Series = Awaited<ReturnType<typeof getBracketSeries>>[number];

async function getParticipants(seasonId: string) {
  const { APL, ACL } = await getStandings(seasonId);
  return Promise.all([...APL, ...ACL].filter((row) => row.qualification.status === "qualified").map(async (row) => {
    const profile = await getTeamProfileBySlug(row.teamId);
    if (!profile) throw new Error(`Missing playoff team: ${row.teamId}`);
    const { slug, name, city, nickname, logos, conference, arena } = profile;
    const team: BracketTeam = { slug, name, city, nickname, logos, conference, seed: row.conferenceRank };
    return { team, arena };
  }));
}

function placeholder(series: Series, higher: boolean) {
  const label = higher ? series.higherSeedLabel : series.lowerSeedLabel;
  switch (series.stage) {
    case "apba-final": return higher ? "APL champion" : "ACL champion";
    case "conference-final": return higher ? "Semi-final 1 winner" : "Semi-final 2 winner";
    default: return label.replace(/^(APL|ACL) /, "").replace("wildcard seed", "wildcard winner");
  }
}

export async function getPlayoffBracket(seasonId?: string): Promise<PlayoffBracketData> {
  const season = resolveSeason(seasonId);
  const planning = season.playoffStatus === "planning";
  const [records, entrants] = await Promise.all([
    getBracketSeries(season.seasonId), planning ? [] : getParticipants(season.seasonId),
  ]);
  const teams = new Map<string, typeof entrants[number]>(entrants.map((entry) => [entry.team.slug, entry]));
  function entrant(id: string) {
    const entry = teams.get(id);
    if (!entry) throw new Error(`Missing playoff seed: ${id}`);
    return entry;
  }

  function participant(series: Series, higher: boolean): SeriesParticipant {
    if (planning) return { team: null, wins: null, winner: false, placeholder: placeholder(series, higher) };
    const id = higher ? series.higherSeedTeamId : series.lowerSeedTeamId;
    const wins = higher ? series.higherSeedWins : series.lowerSeedWins;
    if (!id || wins === null) throw new Error(`Incomplete playoff series: ${series.seriesId}`);
    return { team: entrant(id).team, wins, winner: series.winnerTeamId === id };
  }

  async function matchup(series: Series): Promise<BracketSeries> {
    const participants = [participant(series, true), participant(series, false)];
    // Both wildcards are potential sources until reseeding determines the actual opponent.
    const sources = records.filter((source) => series.qualifierSources.includes(source.seriesId)
      && (planning || participants.some(({ team }) => team?.slug === source.winnerTeamId)));
    const games = await Promise.all((planning ? [] : series.gameIds ?? []).map(async (id): Promise<SeriesGame> => {
      const game = await getGameById(id);
      if (game.phase !== "playoffs" || game.seriesId !== series.seriesId) throw new Error(`Invalid series game: ${id}`);
      const { gameId, seriesGameNumber, localDate, venue, awayScore, homeScore, overtimePeriods } = game;
      const home = entrant(game.homeTeamId);
      return {
        gameId, seriesGameNumber, localDate, venue, awayScore, homeScore, overtimePeriods,
        home: home.team.name, away: entrant(game.awayTeamId).team.name,
        location: home.arena.name === venue ? home.arena.location : undefined,
      };
    }));
    return {
      seriesId: series.seriesId, label: formatPlayoffStage(series.label), bestOf: series.bestOf, participants,
      sources: sources.map((source) => source.seriesId), games: games.sort((a, b) => a.seriesGameNumber - b.seriesGameNumber),
    };
  }

  const matchups = await Promise.all(records.map(matchup));
  const byId = new Map(matchups.map((item) => [item.seriesId, item]));
  function round(conference: ConferenceCode | "APBA", stage: PlayoffGame["playoffStage"]) {
    return records.filter((record) => record.conference === conference && record.stage === stage)
      .map(({ seriesId }) => byId.get(seriesId)!);
  }
  function conference(code: ConferenceCode): ConferenceBracket {
    const semifinals = round(code, "conference-semifinal");
    // Align each played wildcard with its winner's semi-final so the lines never cross.
    const wildcards = planning ? round(code, "wildcard") : semifinals.map((semi) => {
      const wildcard = byId.get(semi.sources[0]);
      if (!wildcard || semi.sources.length !== 1) throw new Error(`Invalid wildcard path: ${semi.seriesId}`);
      return wildcard;
    });
    return { wildcards, semifinals, final: round(code, "conference-final")[0] };
  }
  const final = round("APBA", "apba-final")[0];
  const winner = final.participants.find((side) => side.winner);
  const loser = final.participants.find((side) => !side.winner);
  const champion = winner && loser && season.championTeamId
    ? { team: entrant(season.championTeamId).team, result: `${winner.wins}–${loser.wins}` }
    : null;
  return { seasonId: season.seasonId, APL: conference("APL"), ACL: conference("ACL"), final, champion };
}
