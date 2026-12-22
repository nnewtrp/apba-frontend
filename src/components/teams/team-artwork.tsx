"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

type TeamArtworkProps = {
  src?: string | null;
  alt: string;
  fallback?: ReactNode;
};

// The parent reserves the canvas for both the artwork and its fallback.
export function TeamArtwork({ src, alt, fallback = null }: TeamArtworkProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) return fallback;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      className="object-contain"
      onError={() => setFailedSrc(src)}
    />
  );
}
