"use client";

import Image from "next/image";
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
        <span className="grid h-[15px] w-5 shrink-0 place-items-center">
          <Image
            src={src}
            alt=""
            width={20}
            height={15}
            unoptimized
            className="h-auto max-h-full w-auto max-w-full outline-1 outline-neutral-light-grey"
            onError={() => setFailedSrc(src)}
          />
        </span>
      )}
      <span className={compact && showFlag ? "sr-only" : "min-w-0 wrap-anywhere"}>{countryName}</span>
    </span>
  );
}
