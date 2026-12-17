"use client";

import { UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type PlayerPortraitProps = {
  name: string;
  portrait: string | null;
  watermark?: string;
  thumbnail?: boolean;
};

function isLocalPortrait(portrait: string | null): portrait is string {
  return Boolean(portrait && /^\/[^/\\]/.test(portrait) && !portrait.includes("\\"));
}

export function PlayerPortrait({ name, portrait, watermark, thumbnail }: PlayerPortraitProps) {
  const [failedPortrait, setFailedPortrait] = useState<string | null>(null);
  const showPortrait = isLocalPortrait(portrait) && failedPortrait !== portrait;

  return (
    <div className={`relative isolate grid place-items-center overflow-hidden bg-neutral-light-grey ${thumbnail ? "size-10 shrink-0 rounded-full" : "aspect-[4/5] w-full"}`}>
      {showPortrait ? (
        <Image
          src={portrait}
          alt={`Portrait of ${name}`}
          fill
          sizes={thumbnail ? "40px" : "(min-width: 64rem) 20vw, (min-width: 40rem) 33vw, 50vw"}
          className="object-cover object-top"
          onError={() => setFailedPortrait(portrait)}
        />
      ) : (
        <>
          {watermark && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12%] bg-neutral-charcoal opacity-10 mask-contain mask-center mask-no-repeat"
              style={{ maskImage: `url("${watermark}")` }}
            />
          )}
          {thumbnail && <UserRound aria-hidden="true" strokeWidth={1.25} className="size-3/5 fill-current text-neutral-slate" />}
        </>
      )}
    </div>
  );
}
