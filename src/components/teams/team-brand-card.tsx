import { TeamArtwork } from "./team-artwork";

type TeamBrandCardProps = {
  name: string;
  label: string;
  src?: string;
  wordmark?: boolean;
};

export function TeamBrandCard({ name, label, src, wordmark }: TeamBrandCardProps) {
  return (
    <figure className="overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <div className="grid place-items-center bg-white p-5 text-neutral-grey tablet-portrait:p-7">
        <div className={`relative grid w-full place-items-center ${wordmark ? "h-24 max-w-96 tablet-portrait:h-32" : "h-32 max-w-50 tablet-portrait:h-44"}`}>
          <TeamArtwork src={src} alt={`${name} ${label}`} fallback={<span className="text-body-sm">Artwork unavailable</span>} />
        </div>
      </div>
      <figcaption className="border-t border-border px-2 py-3 text-center font-heading text-heading-5 font-semibold">
        {label}
      </figcaption>
    </figure>
  );
}
