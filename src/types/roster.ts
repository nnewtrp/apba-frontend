import type { basketballPositions } from "@/constants/basketball-positions";
import type { TeamId } from "@/types/team";

export type BasketballPosition = keyof typeof basketballPositions;

interface RosterPerson {
  readonly fullName: string;
  readonly nationality: string;
  readonly nationalityCode: string;
  readonly teamSlug: TeamId;
  readonly portrait: string | null;
}

export interface RosterPlayer extends RosterPerson {
  readonly playerId: string;
  readonly jerseyNumber: number;
  readonly dateOfBirth: string;
  readonly primaryPosition: BasketballPosition;
  readonly secondaryPosition: BasketballPosition | null;
  readonly heightCm: number;
  readonly weightKg: number;
  readonly captain: boolean;
}

export interface HeadCoach extends RosterPerson {
  readonly coachId: string;
  readonly role: string;
}

export interface RosterTeam {
  readonly slug: TeamId;
  readonly pinnedPlayerIds: readonly string[];
}

export interface MasterRoster {
  readonly referenceDate: string;
  readonly teams: readonly RosterTeam[];
  readonly players: readonly RosterPlayer[];
  readonly headCoaches: readonly HeadCoach[];
}
