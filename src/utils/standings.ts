import type { GameRecord, PlayoffPosition, TeamStanding } from "@/types/regular-season";

export function getPlayoffPosition(conferenceRank: number): PlayoffPosition {
  if (conferenceRank === 1 || conferenceRank === 2) return "semifinal";
  return conferenceRank >= 3 && conferenceRank <= 6 ? "wildcard" : "outside";
}

export function formatWinPercentage(value: number | null) {
  return value === null ? "—" : value.toFixed(3).replace(/^0\./, ".");
}

export function formatGamesBehind(value: number, isLeader = value === 0) {
  return isLeader ? "—" : value.toFixed(1);
}

export function formatRecord({ wins, losses }: GameRecord) {
  return `${wins}–${losses}`;
}

export function formatStreak(streak: TeamStanding["streak"]) {
  return streak ? `${streak.type === "win" ? "W" : "L"}${streak.count}` : "—";
}

export function formatPointsPerGame(value: number | null) {
  return value === null ? "—" : value.toFixed(1);
}

export function formatPointDifferential(value: number | null) {
  if (value === null) return "—";
  const formatted = value.toFixed(1);
  return Number(formatted) > 0 ? `+${formatted}` : formatted === "-0.0" ? "0.0" : formatted;
}
