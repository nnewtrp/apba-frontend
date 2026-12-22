"use client";

import { Button } from "@/components/foundations/button";
import { Container } from "@/components/foundations/container";
import { standingsLabels } from "@/components/standings/labels";

export default function StandingsError({ retry }: { retry: () => void }) {
  const labels = standingsLabels.en;
  return (
    <Container as="main" className="space-y-4 py-12 text-center">
      <h1 className="font-semibold">{labels.title}</h1>
      <p role="alert">{labels.error}</p>
      <Button onClick={retry}>{labels.retry}</Button>
    </Container>
  );
}
