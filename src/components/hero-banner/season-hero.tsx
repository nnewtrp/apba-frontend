import { Container } from "@/components/foundations/container";

export function SeasonHero({ title, phase }: { title: string; phase: string }) {
  return (
    <header className="bg-apba-navy text-neutral-white">
      <Container className="flex flex-wrap items-center gap-x-4 gap-y-1 py-4 tablet-portrait:gap-x-5 tablet-portrait:py-5">
        <h1 className="font-promo uppercase">{title}</h1>
        <p className="border-l-2 border-apba-gold pl-4 text-body-sm font-semibold leading-ui tablet-portrait:pl-5 tablet-portrait:text-body-md">
          {phase}
        </p>
      </Container>
    </header>
  );
}
