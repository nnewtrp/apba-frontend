export function TeamHeroWatermark({ src }: { src: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute end-0 top-1/2 hidden size-70 -translate-y-1/2 bg-current opacity-[0.12] mask-contain mask-center mask-no-repeat tablet-portrait:block desktop:size-100"
      style={{ maskImage: `url("${src}")` }}
    />
  );
}
