import { gameCategoryThemes } from "@/constants/theme";
import type { Game } from "@/types/regular-season";
import { gamesLabels, type GamesLocale } from "./labels";

type BadgeProps = { game: Game; locale: GamesLocale; playoffLabel?: string };

export function GameTypeBadge({ game, locale, playoffLabel }: BadgeProps) {
  const labels = gamesLabels[locale];
  const theme = game.category === "APL" ? gameCategoryThemes.apl : game.category === "ACL" ? gameCategoryThemes.acl
    : game.category === "INT" ? gameCategoryThemes.interleague : "apba";

  return (
    <span data-theme={theme}
      className={`inline-block rounded-sm bg-primary px-2 py-1 text-caption font-bold tracking-label ${theme === "apba" ? "text-apba-gold" : "text-primary-foreground"}`}
    >
      {game.phase === "playoffs" ? playoffLabel ?? game.playoffStageLabel : game.phase === "all-star" ? labels.phases["all-star"]
        : game.category === "INT" ? <abbr title={labels.interleague} className="no-underline">INT</abbr> : game.category}
    </span>
  );
}
