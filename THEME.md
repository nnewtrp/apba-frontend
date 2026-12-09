# APBA color system

The ASEAN Professional Basketball Association uses Navy and Gold across the
website. Apply conference colors to APL and ACL content within the association.

## Official palette

| Token | HEX |
| --- | --- |
| `apba-navy` | `#001D41` |
| `apba-gold` | `#D4AF37` |
| `apba-amber` | `#F5A623` |
| `apba-deep-gold` | `#B77912` |
| `apl-blue` | `#0077C8` |
| `apl-bright-blue` | `#159DE0` |
| `apl-light-blue` | `#E8F4FF` |
| `apl-deep-blue` | `#004B87` |
| `acl-green` | `#008A65` |
| `acl-bright-green` | `#00B389` |
| `acl-light-green` | `#E5F7F0` |
| `acl-deep-green` | `#005C43` |
| `neutral-white` | `#FFFFFF` |
| `neutral-ice-white` | `#F5F7FA` |
| `neutral-light-grey` | `#E2E8F0` |
| `neutral-slate` | `#64748B` |
| `neutral-grey` | `#475569` |
| `neutral-charcoal` | `#0F172A` |
| `neutral-dark-surface` | `#111F35` |
| `neutral-midnight-navy` | `#07182F` |
| `status-live` | `#DC2626` |
| `status-success` | `#16A34A` |
| `status-error` | `#B91C1C` |
| `status-warning` | `#D97706` |
| `status-info` | `#2563EB` |

## Semantic colors

`src/styles/theme.css` defines the palette, the semantic variables, and
the scoped overrides. Tailwind v4 registers both layers with `@theme inline`.
Use kebab-case token names. The CSS variable is `--apba-navy`, the Tailwind
registration is `--color-apba-navy`, and a utility is `bg-apba-navy`.

| Semantic token | APBA light default | APL override | ACL override | Dark appearance override |
| --- | --- | --- | --- | --- |
| `background` | neutral-ice-white | — | — | neutral-midnight-navy |
| `foreground` | neutral-charcoal | — | — | neutral-white |
| `surface` | neutral-white | — | — | neutral-dark-surface |
| `surface-muted` | neutral-ice-white | — | — | neutral-midnight-navy |
| `card` | neutral-white | — | — | neutral-dark-surface |
| `card-foreground` | neutral-charcoal | — | — | neutral-white |
| `secondary` | neutral-light-grey | — | — | neutral-grey |
| `secondary-foreground` | neutral-charcoal | — | — | neutral-white |
| `muted` | neutral-light-grey | — | — | neutral-dark-surface |
| `muted-foreground` | neutral-grey | — | — | neutral-light-grey |
| `border` | neutral-light-grey | — | — | neutral-grey |
| `input` | neutral-light-grey | — | — | neutral-grey |
| `primary` | apba-navy | apl-deep-blue | acl-deep-green | — |
| `primary-foreground` | neutral-white | neutral-white | neutral-white | — |
| `accent` | apba-gold | apl-blue | acl-green | — |
| `accent-foreground` | apba-navy | neutral-white | neutral-white | — |
| `accent-hover` | apba-amber | apl-deep-blue | acl-deep-green | — |
| `ring` | apba-deep-gold | apl-blue | acl-deep-green | — |
| `accent-soft` | 15% accent mixed with neutral-white | apl-light-blue | acl-light-green | — |
| `accent-soft-foreground` | neutral-charcoal | — | — | — |
| `destructive` | status-error | — | — | — |
| `destructive-foreground` | neutral-white | — | — | — |
| `navigation` | apba-navy | — | — | — |
| `navigation-foreground` | neutral-white | — | — | — |
| `navigation-accent` | apba-gold | — | — | — |
| `footer` | neutral-midnight-navy | — | — | — |
| `footer-foreground` | neutral-white | — | — | — |

A dash means that layer inherits the token. Theme scopes own the accent and
primary colors. Appearance scopes own neutral UI colors. The default is light.
Use `data-appearance="dark"` to opt into dark mode for a subtree and
`data-appearance="light"` to reset it. The site has no automatic mode switching.

## Using colors and theme scopes

Use `bg-card text-card-foreground border-border` for cards and
`bg-primary text-primary-foreground` for filled controls. Use
`bg-navigation text-navigation-foreground` with `text-navigation-accent` for
global navigation, and `bg-footer text-footer-foreground` for the footer.
Primitive utilities are available for direct brand applications and charts.
Examples include `bg-apba-navy text-apba-gold`, `bg-apl-bright-blue`, and
`bg-acl-bright-green`. Variants and opacity modifiers work with these tokens,
for example `md:bg-surface`, `hover:bg-accent-hover`, `bg-accent/15`,
and `focus-visible:ring-2 focus-visible:ring-ring`.

```tsx
import { ConferenceTheme } from "@/components/conference-theme";

<ConferenceTheme theme="apl" className="bg-card text-card-foreground">
  <h2>APL standings</h2>
  <span className="bg-accent-soft text-accent-soft-foreground">APL</span>
</ConferenceTheme>

<ConferenceTheme theme="acl">
  <button className="bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">
    ACL schedule
  </button>
</ConferenceTheme>
```

Use the `data-theme` attribute directly on semantic elements such as `section`
or `table` when a wrapper would interfere with the markup. An explicit
`data-theme="apba"` resets the brand tokens within a conference scope.
Navigation, footer, and functional colors are shared across all scopes.

Use APBA on the home page, association-wide news, standings and schedules,
team and player directories, statistics, playoffs, All-Star events, awards,
About pages, and general controls. Apply APL or ACL scopes to the respective
conference standings, labels, game categories, schedule filters, statistics,
and indicators.

Use `gameCategoryThemes` to map Interleague to APBA and conference games to APL
or ACL. Apply the game status and result mappings independently. Use text labels
such as Live, Completed, Postponed, Win, and Loss alongside status indicators.

## Accessibility

- Normal text needs at least 4.5:1 contrast. Large text and essential control
  boundaries and graphics need at least 3:1 against adjacent colors.
  [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) ·
  [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- White on ACL Green is 4.35:1. Use white on ACL Deep Green through the
  primary pair for filled controls (8.04:1), or use charcoal on ACL Light
  Green through the soft accent pair for small badges (16.06:1). White on
  APL Blue is 4.70:1. Navy on APBA Gold is 7.98:1.
- Use an offset, visible keyboard focus outline. Pair the theme ring with an
  outline that contrasts with the adjacent surface, particularly in dark
  appearance. The preview uses `outline-foreground` with the theme ring on
  inputs.
- Use a stronger boundary such as `border-muted-foreground` to identify
  inputs. Reserve the default `border` and `input` colors for subtle
  separators or treatments with another contrasting cue.
- Keep labels visible and use the status colors as supporting markers. Verify
  contrast again when changing hover states, opacity, or backgrounds.

## Team colors

Team branding is scoped within the existing APBA, APL, ACL and appearance
layers. Conference tokens still control conference UI. Light and dark
appearance tokens still control neutral surfaces and text. A team scope
owns only its team branding tokens.

The official v1.1 registry is in `src/constants/team-colors.ts`. Each
`BrandColor` stores the official name and six-digit HEX value.
`TeamColorPalette` requires all five `TeamColorRole` keys.
`TeamId` in `src/types/team.ts` uses the stable team logo slugs.
`TeamThemeVariables` types the five background and five foreground properties.

| Palette | Role | Brand property | Paired foreground property |
| --- | --- | --- | --- |
| Core | Primary | `--team-primary` | `--team-on-primary` |
| Core | Secondary | `--team-secondary` | `--team-on-secondary` |
| Core | Accent | `--team-accent` | `--team-on-accent` |
| Extended | Alternate | `--team-alternate` | `--team-on-alternate` |
| Extended | Supplemental | `--team-supplemental` | `--team-on-supplemental` |

All ten properties are mapped in `src/styles/team-theme.css` using
`@theme inline`. Use static utility names such as
`bg-team-primary text-team-on-primary`, `border-team-secondary`,
`ring-team-accent`, or `bg-linear-to-r from-team-alternate to-team-supplemental`.
The mappings fall back to the surrounding theme outside a team scope.
The existing `text-team-primary-foreground` and
`text-team-accent-foreground` utilities are compatibility aliases.

`TeamTheme` renders a div with `data-team` and all ten properties in its
server-rendered style. It accepts standard div props. Each nested team
overrides all ten properties for its own subtree. Use `isTeamId` to narrow
external input before rendering, for example before showing a profile or
returning a route-level 404. A runtime lookup of an unknown ID throws.

```tsx
import { TeamColorPalette } from "@/components/teams/team-color-palette";
import { TeamTheme } from "@/components/teams/team-theme";

<div className="grid gap-4 sm:grid-cols-2">
  <TeamTheme team="manila-lakans" className="bg-team-primary p-4 text-team-on-primary">
    Manila Lakans
  </TeamTheme>
  <TeamTheme team="bangkok-emeralds" className="bg-team-primary p-4 text-team-on-primary">
    Bangkok Emeralds
  </TeamTheme>
</div>

<TeamTheme team="manila-lakans" className="bg-team-primary p-4 text-team-on-primary">
  <h3>Manila Lakans</h3>
  <TeamColorPalette team="bangkok-emeralds" locale="th" />
</TeamTheme>
```

The palette renders its own team scope. Pass `locale="en"` or `locale="th"`
from the profile's locale. Official names are displayed as supplied.
Clipboard copy requires a secure browser context. The HEX value stays
selectable if clipboard access fails.

Use the matching `text-team-on-*` utility on solid team backgrounds. The
derived token selects black or white based on the higher relative luminance
contrast ratio. Verify contrast independently on gradients, images, or
surfaces with opacity, and when using a brand color as text.

For future updates, use the exact approved names and HEX values, keep every
team's five roles, and check the roster against the logo catalog. Alternate
and supplemental are general branding roles. Add labels to both message
catalogs when changing palette UI. Recheck contrast and scope isolation after
palette changes.

Run `npm run dev` and visit `/dev/theme` to inspect the global and conference
palettes, team swatches, clipboard controls, and sibling and nested scopes.
The route returns a 404 in production.
