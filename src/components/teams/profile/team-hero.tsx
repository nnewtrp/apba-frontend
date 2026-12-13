import Image from "next/image";
import { Container } from "@/components/foundations/container";
import { selectTeamAssetV19 } from "@/libs/team-logos/selection.mjs";
import type { TeamProfile } from "@/types/team";
import { TeamHeroWatermark } from "./team-hero-watermark";

export function TeamHero({ team }: { team: TeamProfile }) {
  const { asset: crest } = selectTeamAssetV19(team.slug, "traditional", "team", 160, 2);
  const { asset: alternate } = selectTeamAssetV19(team.slug, "alternate", "team", 400, 2);

  return (
    <header className="relative isolate overflow-hidden bg-team-primary text-team-on-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-team-secondary tablet-portrait:after:h-1">
      <TeamHeroWatermark src={alternate.src} />
      <Container>
        <div className="relative grid min-h-39 grid-cols-[auto_minmax(0,1fr)] items-center gap-4 py-4 tablet-portrait:min-h-46 tablet-portrait:gap-6 tablet-portrait:pe-62 tablet-landscape:pe-72 desktop:min-h-52 desktop:gap-8 desktop:pe-100">
          <Image
            src={crest.src}
            width={crest.width}
            height={crest.height}
            alt={`${team.name} crest`}
            unoptimized
            className="size-22 object-contain drop-shadow-[0_1px_2px_rgb(0_0_0/35%)] tablet-portrait:size-32 desktop:size-40"
          />
          <div className="min-w-0">
            <h1 className="wrap-anywhere uppercase">
              <span className="block font-heading text-base leading-heading font-semibold tracking-label not-italic tablet-portrait:text-xl desktop:text-2xl">
                {team.city}{" "}
              </span>
              <span className="block font-promo text-[clamp(1.75rem,7vw,2rem)] leading-none tablet-portrait:text-[42px] desktop:text-[56px]">
                {team.nickname}
              </span>
            </h1>
            <div aria-hidden="true" className="mt-3 h-0.5 w-8 bg-team-secondary tablet-portrait:w-10" />
            <p className="mt-2 text-xs leading-ui tablet-portrait:text-sm desktop:text-base">
              {team.country} · {team.conference.toUpperCase()} Conference
            </p>
          </div>
        </div>
      </Container>
    </header>
  );
}
