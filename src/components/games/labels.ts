import en from "../../../messages/en.json";
import th from "../../../messages/th.json";

export const gamesLabels = { en: en.games, th: th.games };
export type GamesLocale = keyof typeof gamesLabels;
export type GamesLabels = typeof en.games;
