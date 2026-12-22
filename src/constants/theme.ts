export const themes = ["apba", "apl", "acl"] as const;

export type Theme = (typeof themes)[number];
export type Conference = Exclude<Theme, "apba">;
export type GameCategory = Conference | "interleague";

export const gameCategoryThemes = {
  interleague: "apba",
  apl: "apl",
  acl: "acl",
} as const satisfies Record<GameCategory, Theme>;

export const statusIndicatorClasses = {
  live: "bg-status-live",
  success: "bg-status-success",
  error: "bg-status-error",
  warning: "bg-status-warning",
  info: "bg-status-info",
} as const;

export type SemanticStatus = keyof typeof statusIndicatorClasses;
export type GameStatus = "scheduled" | "live" | "completed" | "postponed";
export type GameResult = "win" | "loss";

export const gameStatusIndicators = {
  scheduled: "info",
  live: "live",
  completed: "info",
  postponed: "warning",
} as const satisfies Record<GameStatus, SemanticStatus>;

export const gameResultIndicators = {
  win: "success",
  loss: "error",
} as const satisfies Record<GameResult, SemanticStatus>;
