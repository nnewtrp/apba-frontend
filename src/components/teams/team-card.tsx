import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Team } from "@/types/team";

export type DirectoryTeam = Pick<Team, "slug" | "city" | "nickname" | "conference"> & {
  logo: Team["logos"]["minimal"];
  primary: Team["colors"]["primary"]["hex"];
  nicknameColor: Team["colors"]["primary"]["hex"];
};

export function TeamCard({ slug, city, nickname, logo, primary, nicknameColor }: DirectoryTeam) {
  const style = { "--card-team-primary": primary } as CSSProperties;

  return (
    <Link
      href={`/teams/${slug}`}
      style={style}
      className="group relative flex h-full min-h-39 flex-col items-center justify-center overflow-hidden rounded-card border border-border bg-neutral-white px-3 py-3 text-center shadow-xs hover:border-(--card-team-primary) hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-safe:transition-[translate,border-color,box-shadow] motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 tablet-portrait:min-h-45 tablet-portrait:p-4 tablet-landscape:min-h-50 tablet-landscape:p-5"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-(--card-team-primary) tablet-landscape:h-[5px]" />
      <Image
        {...logo}
        alt=""
        unoptimized
        className="mb-2 size-16 shrink-0 object-contain motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover:scale-105 tablet-portrait:size-20 tablet-landscape:mb-3 tablet-landscape:size-24"
      />
      <span className="text-xs leading-ui font-medium text-neutral-grey tablet-portrait:text-sm tablet-landscape:text-base">
        {city}
      </span>
      <span
        className="mt-0.5 w-full font-heading text-base leading-heading font-extrabold wrap-anywhere uppercase tablet-portrait:text-lg tablet-landscape:text-[22px]"
        style={{ color: nicknameColor }}
      >
        {nickname}
      </span>
    </Link>
  );
}
