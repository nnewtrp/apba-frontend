import { navigationLinks, type NavigationItem } from "@/constants/navigation";

export function normalizeInternalPath(href: string): string | undefined {
  if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\")) {
    return undefined;
  }

  const [pathname] = href.split(/[?#]/, 1);
  try {
    return pathname.replace(/\/+$/, "").split("/")
      .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
      .join("/") || "/";
  } catch {
    return undefined;
  }
}

export function* internalNavigationItems(
  items: readonly NavigationItem[] = navigationLinks,
): Generator<NavigationItem & { path: string }> {
  for (const item of items) {
    const path = item.href && normalizeInternalPath(item.href);
    if (path) yield { ...item, path };
    if (item.children) yield* internalNavigationItems(item.children);
  }
}

export function findNavigationItem(href: string) {
  const path = normalizeInternalPath(href);
  if (!path) return undefined;

  for (const item of internalNavigationItems()) {
    if (item.path === path) return item;
  }
}
