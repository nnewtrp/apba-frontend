"use client";

import Image from "next/image";
import { useState } from "react";
import type { TeamId } from "@/types/team";

// The image follows the card padding and moves into the one-third sidebar at 64rem.
const arenaImageSizes = [
  "(min-width: 106rem) 483px",
  "(min-width: 90rem) calc(33.333vw - 82px)",
  "(min-width: 75rem) calc(33.333vw - 71.33px)",
  "(min-width: 64rem) calc(33.333vw - 66px)",
  "(min-width: 48rem) calc(100vw - 90px)",
  "calc(100vw - 66px)",
].join(", ");

export function TeamArenaImage({ slug, arenaName }: { slug: TeamId; arenaName: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <figure className="mb-3 overflow-hidden rounded-default border-team-primary">
      <div className="relative aspect-video overflow-hidden bg-surface-muted">
        <Image
          src={`/images/arenas/${slug}.webp`}
          alt={`Exterior illustration of ${arenaName}`}
          fill
          sizes={arenaImageSizes}
          loading="lazy"
          className="object-cover object-center"
          onError={() => setFailed(true)}
        />
      </div>
    </figure>
  );
}
