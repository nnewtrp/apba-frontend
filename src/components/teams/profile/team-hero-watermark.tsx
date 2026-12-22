export function TeamHeroWatermark({ src }: { src: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -end-8 top-1/2 size-[min(50vw,17.5rem)] -translate-y-1/2 bg-current opacity-[0.08] mask-contain mask-center mask-no-repeat tablet-portrait:end-0 tablet-portrait:opacity-[0.12] desktop:size-100"
      style={{ maskImage: `url("${src}")` }}
    />
  );
}
