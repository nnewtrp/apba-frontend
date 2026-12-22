import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useId, type ComponentProps, type CSSProperties } from "react";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { Container } from "@/components/foundations/container";

const variants = {
  apba: { brand: "apba", accent: "var(--apba-gold)" },
  apl: { brand: "apl", accent: "var(--apl-bright-blue)" },
  acl: { brand: "acl", accent: "var(--acl-bright-green)" },
  interleague: { brand: "apba", accent: "var(--apba-gold)" },
  championship: { brand: "apba", accent: "var(--apba-gold)" },
} as const;

type HeroBannerProps = {
  eyebrow: string;
  headline: string;
  tagline: string;
  highlightedText?: string;
  ctaLabel: string;
  ctaHref: string;
  backgroundImage: ImageProps["src"];
  backgroundPosition?: CSSProperties["objectPosition"];
  foregroundImage?: ImageProps["src"];
  foregroundImageAlt?: string;
  brandLogo?: ComponentProps<typeof BrandLogo>;
  accentColor?: string;
  variant?: keyof typeof variants;
  showBrandLogo?: boolean;
  removeLightBackdrop?: boolean;
  headingAs?: "h1" | "h2";
};

export function HeroBanner({
  eyebrow,
  headline,
  tagline,
  highlightedText,
  ctaLabel,
  ctaHref,
  backgroundImage,
  backgroundPosition,
  foregroundImage,
  foregroundImageAlt = "",
  brandLogo,
  accentColor,
  variant = "apba",
  showBrandLogo = true,
  removeLightBackdrop = false,
  headingAs: Heading = "h2",
}: HeroBannerProps) {
  const id = useId();
  const filterId = `${id}-foreground`;
  const { brand, accent } = variants[variant];
  const highlightAt = highlightedText ? tagline.indexOf(highlightedText) : -1;
  const highlight = highlightAt >= 0 ? highlightedText : undefined;
  const style = { "--hero-accent": accentColor ?? accent } as CSSProperties;

  return (
    <section className="hero-banner" aria-labelledby={id} style={style}>
      <Image
        src={backgroundImage}
        alt=""
        draggable={false}
        fill
        sizes="100vw"
        loading="eager"
        className="hero-banner-background"
        style={{ objectPosition: backgroundPosition }}
      />
      <div className="hero-banner-overlay" aria-hidden="true" />
      <div className="hero-banner-diagonals" aria-hidden="true" />

      <Container
        className="hero-banner-inner"
        data-artwork={foregroundImage ? "" : undefined}
        data-logo={showBrandLogo ? "" : undefined}
      >
        <div className="hero-banner-copy">
          <p className="hero-banner-eyebrow">{eyebrow}</p>
          <Heading className="hero-banner-headline" id={id}>{headline}</Heading>
          <p className="hero-banner-tagline">
            {highlight ? (
              <>
                {tagline.slice(0, highlightAt)}
                <strong>{highlight}</strong>
                {tagline.slice(highlightAt + highlight.length)}
              </>
            ) : tagline}
          </p>
          <Link className="hero-banner-cta" href={ctaHref} draggable={false}>
            {ctaLabel}
            <ArrowRight aria-hidden="true" size={22} />
          </Link>
        </div>

        {foregroundImage && (
          <div className="hero-banner-artwork">
            {/* The supplied player PNG has a light checkerboard baked into its pixels. */}
            {removeLightBackdrop && (
              <svg aria-hidden="true" className="hero-banner-filter" width="0" height="0">
                <defs>
                  <filter id={filterId} colorInterpolationFilters="sRGB">
                    <feColorMatrix in="SourceGraphic" type="matrix" result="shadows" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -6 -6 -6 0 15.9" />
                    <feColorMatrix in="SourceGraphic" type="matrix" result="warmColors" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0   14 0 -14 0 -0.18" />
                    <feColorMatrix in="SourceGraphic" type="matrix" result="coolColors" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0   -14 0 14 0 -0.18" />
                    <feMerge result="foregroundMask">
                      <feMergeNode in="shadows" />
                      <feMergeNode in="warmColors" />
                      <feMergeNode in="coolColors" />
                    </feMerge>
                    <feComposite in="SourceGraphic" in2="foregroundMask" operator="in" />
                  </filter>
                </defs>
              </svg>
            )}
            <div className="hero-banner-players">
              <Image
                src={foregroundImage}
                alt={foregroundImageAlt}
                draggable={false}
                fill
                sizes="(min-width: 1920px) 820px, (min-width: 1024px) 44vw, (min-width: 768px) 460px, 100vw"
                loading="eager"
                style={removeLightBackdrop ? { filter: `url("#${filterId}")` } : undefined}
              />
            </div>
          </div>
        )}

        {showBrandLogo && (
          <div className="hero-banner-brand">
            <BrandLogo
              tone="white-accent"
              size="lg"
              alt=""
              sizes="(min-width: 1867px) 224px, (min-width: 1200px) 12vw, 0px"
              {...(brandLogo ?? { brand })}
              draggable={false}
              className={`hero-banner-logo ${brandLogo?.className ?? ""}`}
            />
          </div>
        )}
      </Container>
    </section>
  );
}
