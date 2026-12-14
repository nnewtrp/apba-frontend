export type NavigationItem = {
  label: string;
  href?: string;
  children?: readonly NavigationItem[];
};

export const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "News", href: "/news" },
  { label: "Games", href: "/games" },
  { label: "Standings", href: "/standings" },
  { label: "Teams", href: "/teams" },
  { label: "Players", href: "/players" },
  { label: "Stats", href: "/stats" },
  { label: "Watch", href: "/watch" },
  { label: "Tickets", href: "/tickets" },
  { label: "Shop", href: "/shop" },
] as const satisfies readonly NavigationItem[];
