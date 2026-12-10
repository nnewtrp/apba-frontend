import Image from "next/image";
import Link from "next/link";
import type { Team } from "@/types/team";

export type DirectoryTeam = Pick<Team, "slug" | "city" | "nickname" | "conference"> & {
  logo: Team["logos"]["minimal"];
  primary: Team["colors"]["primary"]["hex"];
};

export function TeamCard({ slug, city, nickname, logo, primary }: DirectoryTeam) {
  // These two primaries need a darker shade to reach 3:1 at the large, bold label size.
  const nicknameColor = primary === "#D4A017" || primary === "#64B5F6"
    ? `color-mix(in srgb, ${primary} 80%, black)`
    : primary;

  return (
    <Link
      href={`/teams/${slug}`}
      className="flex h-full flex-col items-center rounded-card border border-border bg-card px-2 py-5 text-center transition-colors hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring tablet-portrait:py-6"
    >
      <Image
        {...logo}
        alt=""
        unoptimized
        className="mb-3 size-20 object-contain tablet-portrait:size-28"
      />
      <span className="text-body-sm font-medium text-muted-foreground">{city}</span>
      <span className="mt-1 font-heading text-2xl leading-none font-bold uppercase" style={{ color: nicknameColor }}>
        {nickname}
      </span>
    </Link>
  );
}
