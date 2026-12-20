import en from "../../../messages/en.json";
import th from "../../../messages/th.json";

export const standingsLabels = { en: en.standings, th: th.standings };
export type StandingsLabels = typeof en.standings;
export const views = ["ALL", "APL", "ACL", "APBA"] as const;
export const statistics = ["GP", "W", "L", "PCT", "GB", "HOME", "AWAY", "CONF", "INT", "L10", "STRK"] as const;
