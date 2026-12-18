"use client";

import { useState } from "react";
import { getCountryFlagUrl } from "@/utils/country-flag";

type CountryFlagProps = {
  countryCode: string;
  countryName: string;
  compact?: boolean;
};

export function CountryFlag({ countryCode, countryName, compact }: CountryFlagProps) {
  const src = getCountryFlagUrl(countryCode);
  const [failedSrc, setFailedSrc] = useState<string>();
  const showFlag = src && src !== failedSrc;

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {showFlag && (
        <span className="flex h-[15px] w-5 shrink-0 items-center justify-center">
          {/* FlagCDN serves 40px images with varying aspect ratios. Let the outline follow the intrinsic image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            loading="lazy"
            className="max-h-full max-w-full outline-1 outline-neutral-light-grey"
            onError={() => setFailedSrc(src)}
          />
        </span>
      )}
      <span className={compact && showFlag ? "sr-only" : "min-w-0 wrap-anywhere"}>{countryName}</span>
    </span>
  );
}
