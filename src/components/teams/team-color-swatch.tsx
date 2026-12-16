import type { BrandColor } from "@/types/team-color";

export function TeamColorSwatch({ role, color }: { role: string; color: BrandColor }) {
  return (
    <li className="min-w-0 overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-xs">
      <div aria-hidden="true" className="h-20 border-b border-border tablet-portrait:h-24" style={{ backgroundColor: color.hex }} />
      <div className="p-3 tablet-portrait:p-4">
        <p className="text-caption font-medium text-muted-foreground">{role}</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="wrap-anywhere font-semibold">{color.name}</span>
          <code className="text-body-sm text-muted-foreground">{color.hex}</code>
        </div>
      </div>
    </li>
  );
}
