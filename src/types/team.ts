import type { Conference } from "@/constants/theme";
import type { TeamColorPalette } from "@/types/team-color";

// Stable team slugs used by the team logo catalog and asset paths.
export type TeamId =
  | "manila-lakans"
  | "jakarta-garuda"
  | "bangkok-guardians"
  | "singapore-lions"
  | "saigon-navigators"
  | "cebu-voyagers"
  | "yangon-golden-eagles"
  | "davao-phoenix"
  | "johor-mariners"
  | "da-nang-waves"
  | "manila-bayhawks"
  | "jakarta-capitals"
  | "bangkok-emeralds"
  | "kuala-lumpur-skyliners"
  | "hanoi-dragons"
  | "surabaya-sharks"
  | "bandung-volcanoes"
  | "phnom-penh-naga"
  | "chiang-mai-highlanders"
  | "penang-straitsmen";

export interface TeamArena {
  readonly name: string;
  readonly location: string;
  /** Provisional figure pending venue verification. */
  readonly planningCapacity: number;
}

export interface TeamRecord {
  readonly slug: TeamId;
  readonly name: string;
  readonly city: string;
  readonly nickname: string;
  readonly country: string;
  readonly countryCode: string;
  readonly conference: Conference;
  readonly displayOrder: number;
  readonly conferenceOrder: number;
  /** Provisional code pending league approval. */
  readonly proposedCode: string;
  readonly homeArena: TeamArena;
}

export interface TeamLogo {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

export interface Team extends TeamRecord {
  readonly id: TeamId;
  readonly colors: TeamColorPalette;
  readonly logos: { readonly minimal: TeamLogo };
}
