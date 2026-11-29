import Image from "next/image";
import type { Conference } from "@/constants/theme";

const brands = {
  apba: {
    name: "ASEAN Professional Basketball Association",
    assets: { full: [679, 546], compact: [674, 455], symbol: [412, 326], wordmark: [674, 117] },
  },
  apl: {
    name: "ASEAN Premier League",
    assets: { full: [459, 244], compact: [455, 203] },
  },
  acl: {
    name: "ASEAN Continental League",
    assets: { full: [484, 244], compact: [439, 203] },
  },
} as const;

const heights = { sm: 32, md: 48, lg: 80 };

type SharedProps = {
  tone?: "color" | "white" | "white-accent";
  size?: keyof typeof heights;
  alt?: string;
  className?: string;
  sizes?: string;
  draggable?: boolean;
};

type BrandLogoProps = SharedProps & (
  | { brand?: "apba"; variant?: keyof typeof brands.apba.assets }
  | { brand: Conference; variant?: "full" | "compact" }
);

export function BrandLogo(props: BrandLogoProps) {
  const { brand = "apba", variant = "full", tone = "color", size = "md", alt, className = "", sizes, draggable } = props;
  const { name } = brands[brand];
  const [width, height] = variant === "symbol" || variant === "wordmark"
    ? brands.apba.assets[variant]
    : brands[brand].assets[variant];
  const displayHeight = heights[size];

  return (
    <Image
      src={`/images/brand/${brand}/${brand}-${variant}-${tone}.png`}
      alt={alt ?? name}
      width={Math.round(width * displayHeight / height)}
      height={displayHeight}
      sizes={sizes}
      draggable={draggable}
      className={`h-auto max-w-full ${className}`}
    />
  );
}
