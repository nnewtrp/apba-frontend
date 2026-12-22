import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type HeaderProps = {
  id: string;
  title: string;
  href: string;
  action: string;
  children?: ReactNode;
};

export function SectionHeader({ id, title, href, action, children }: HeaderProps) {
  return (
    <header className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-2 min-[23rem]:gap-x-3 tablet-portrait:gap-x-6">
      <h2 id={id} className="flex items-center gap-2 font-extrabold uppercase text-[light-dark(var(--apba-navy),var(--foreground))] max-[23rem]:text-heading-4 min-[23rem]:gap-3">
        <span aria-hidden className="h-[0.8em] w-1.5 -skew-x-12 bg-apba-gold" />
        {title}
      </h2>
      {children}
      <Link
        href={href}
        className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-sm text-caption font-semibold hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring sm:gap-2 sm:text-body-sm"
      >
        {action}<ArrowRight aria-hidden className="size-4" />
      </Link>
    </header>
  );
}
