import { TeamArtwork } from "./team-artwork";
import { TeamUniformPreview, type UniformPreviewProps } from "./team-uniform-preview";

export function TeamUniformCard(props: UniformPreviewProps) {
  const { name, uniform: { edition, colors, image } } = props;

  return (
    <figure className="overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <div className="grid h-60 place-items-center bg-neutral-light-grey px-2 py-4 tablet-portrait:h-80 tablet-portrait:py-6">
        <div className="relative grid size-full place-items-center">
          <TeamArtwork src={image} alt={`${name} ${edition} uniform`} fallback={<TeamUniformPreview {...props} />} />
        </div>
      </div>
      <figcaption className="flex flex-col gap-2 border-t border-border p-3 tablet-portrait:flex-row tablet-portrait:items-center tablet-portrait:justify-between tablet-portrait:p-4">
        <span className="font-heading text-heading-5 font-semibold capitalize">{edition}</span>
        <span className="flex gap-1">
          {[colors.primary, colors.secondary1, colors.secondary2].map((hex, index) => (
            <span key={index} title={hex} className="size-4 rounded-full border border-border" style={{ backgroundColor: hex }}>
              <span className="sr-only">{hex}</span>
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
