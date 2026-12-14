import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MaintenancePage } from "@/components/page-status/maintenance-page";
import { findNavigationItem, internalNavigationItems } from "@/utils/navigation";

export function generateStaticParams() {
  return [...new Set(Array.from(internalNavigationItems(), ({ path }) => path))]
    .filter((path) => path !== "/")
    .map((path) => ({ slug: path.slice(1).split("/").map(decodeURIComponent) }));
}

async function getPlannedPage(params: PageProps<"/[...slug]">["params"]) {
  const { slug } = await params;
  const item = findNavigationItem(`/${slug.map(encodeURIComponent).join("/")}`);
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: PageProps<"/[...slug]">): Promise<Metadata> {
  const { label } = await getPlannedPage(params);
  return {
    title: `${label} – Under Maintenance | APBA`,
    robots: { index: false, follow: true },
  };
}

export default async function PlannedPage({ params }: PageProps<"/[...slug]">) {
  const { label } = await getPlannedPage(params);
  return <MaintenancePage pageName={label} />;
}
