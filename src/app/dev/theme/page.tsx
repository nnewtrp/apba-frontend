import { readFileSync } from "node:fs";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { Button } from "@/components/foundations/button";
import { Container } from "@/components/foundations/container";
import { ConferenceTheme } from "@/components/conference-theme";
import { TeamColorPalette } from "@/components/teams/team-color-palette";
import { TeamTheme } from "@/components/teams/team-theme";
import {
  gameCategoryThemes,
  statusIndicatorClasses,
  themes,
  type GameCategory,
  type Theme,
} from "@/constants/theme";

const themeNames = {
  apba: "APBA · ASEAN Professional Basketball Association",
  apl: "APL · ASEAN Premier League",
  acl: "ACL · ASEAN Continental League",
} satisfies Record<Theme, string>;

const categoryNames = {
  interleague: "Interleague",
  apl: "APL",
  acl: "ACL",
} satisfies Record<GameCategory, string>;

const categories = ["interleague", "apl", "acl"] as const;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const badge = "inline-block rounded-pill bg-accent-soft px-3 py-1 text-body-sm font-semibold text-accent-soft-foreground";

function Palette() {
  const css = readFileSync("src/styles/theme.css", "utf8");
  const swatches = Array.from(css.matchAll(/^  --([\w-]+): (#[\dA-F]{6});$/gm));

  return (
    <section aria-labelledby="palette-heading" className="space-y-4">
      <h2 id="palette-heading" className="font-semibold">Official palette</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {swatches.map(([, token, hex]) => (
          <li key={token} className="overflow-hidden rounded-card border border-border bg-card text-card-foreground">
            <div
              aria-hidden="true"
              className="h-14 border-b border-border"
              style={{ backgroundColor: `var(--${token})` }}
            />
            <div className="space-y-1 p-3">
              <p className="text-body-sm font-semibold capitalize">{token.replaceAll("-", " ")}</p>
              <p className="break-all text-caption text-muted-foreground"><code>{token}</code></p>
              <p className="text-caption text-muted-foreground"><code>{hex}</code></p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ThemeCard({ theme }: { theme: Theme }) {
  const id = `preview-${theme}`;

  return (
    <ConferenceTheme theme={theme} className="overflow-hidden rounded-card border border-border bg-card text-card-foreground">
      <div aria-hidden="true" className="h-1 bg-accent" />
      <section aria-labelledby={id} className="space-y-4 p-4">
        <BrandLogo brand={theme} variant="compact" size="sm" alt="" />
        <h3 id={id} className="font-semibold">{themeNames[theme]}</h3>
        <span className={badge}>{theme === "apba" ? "Association" : `${theme.toUpperCase()} conference`}</span>
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Primary</Button>
          <Button variant="secondary" size="sm">Secondary</Button>
        </div>
        <div>
          <label htmlFor={`${id}-input`} className="block text-body-sm font-medium">Team search</label>
          <input
            id={`${id}-input`}
            className={`mt-1 w-full rounded-default border border-muted-foreground bg-surface px-3 py-2 text-body-sm leading-ui text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring ${focus}`}
            placeholder="Enter team name"
          />
        </div>
      </section>
    </ConferenceTheme>
  );
}

function Standings() {
  return (
    <ConferenceTheme theme="apl" className="overflow-x-auto rounded-card border border-border bg-card text-card-foreground">
      <table className="w-full numeric-data text-left text-body-sm">
        <caption className="bg-primary px-4 py-3 text-left font-semibold text-primary-foreground">
          APL standings · sample data
        </caption>
        <thead className="bg-accent-soft text-accent-soft-foreground">
          <tr>
            <th scope="col" className="px-4 py-2">Team</th>
            <th scope="col" className="px-4 py-2">Wins</th>
            <th scope="col" className="px-4 py-2">Losses</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="px-4 py-2 font-medium">Example team A</th>
            <td className="px-4 py-2">8</td>
            <td className="px-4 py-2">2</td>
          </tr>
          <tr className="border-t border-border">
            <th scope="row" className="px-4 py-2 font-medium">Example team B</th>
            <td className="px-4 py-2">6</td>
            <td className="px-4 py-2">4</td>
          </tr>
        </tbody>
      </table>
    </ConferenceTheme>
  );
}

export default function ThemePreview() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <Container as="main" className="space-y-10 py-12">
      <h1 className="font-semibold">APBA theme preview</h1>
      <Palette />
      <section aria-labelledby="themes-heading" className="space-y-4">
        <h2 id="themes-heading" className="font-semibold">Association and conferences</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
          {themes.map((theme) => <ThemeCard key={theme} theme={theme} />)}
        </div>
      </section>
      <section aria-labelledby="games-heading" className="space-y-4">
        <h2 id="games-heading" className="font-semibold">Game categories and statuses</h2>
        <ul className="flex flex-wrap gap-2" aria-label="Game categories">
          {categories.map((category) => (
            <li key={category}>
              <ConferenceTheme theme={gameCategoryThemes[category]}>
                <span className={badge}>{categoryNames[category]}</span>
              </ConferenceTheme>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-4" aria-label="Status indicators">
          {Object.entries(statusIndicatorClasses).map(([status, dot]) => (
            <li key={status} className="flex items-center gap-2 text-body-sm font-medium capitalize">
              <span aria-hidden="true" className={`size-2 rounded-pill ${dot}`} />
              {status === "info" ? "Information" : status}
            </li>
          ))}
        </ul>
        <Standings />
      </section>
      <section aria-labelledby="scopes-heading" className="space-y-4">
        <h2 id="scopes-heading" className="font-semibold">Nested themes and appearance</h2>
        <ConferenceTheme theme="apl">
          <div data-appearance="dark" className="space-y-3 rounded-card bg-background p-4 text-foreground">
            <h3 className="font-semibold">APL · Dark</h3>
            <span className={badge}>APL parent</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <ConferenceTheme theme="acl" className="rounded-default border border-border bg-surface p-3">
                <h4 className="mb-2 font-semibold">ACL · Inherited dark</h4>
                <span className={badge}>ACL child</span>
              </ConferenceTheme>
              <div data-appearance="light" className="rounded-default border border-border bg-surface p-3 text-foreground">
                <h4 className="mb-2 font-semibold">APL · Nested light</h4>
                <span className={badge}>APL sibling</span>
              </div>
            </div>
            <ConferenceTheme theme="apba" className="rounded-default border border-border bg-surface p-3">
              <h4 className="mb-2 font-semibold">APBA · Inherited dark</h4>
              <span className={badge}>APBA reset</span>
            </ConferenceTheme>
          </div>
        </ConferenceTheme>
      </section>
      <section aria-labelledby="team-colors-heading" className="space-y-4">
        <h2 id="team-colors-heading" className="font-semibold">Team colors</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ConferenceTheme theme="apl" className="space-y-4 rounded-card bg-surface p-4 text-foreground">
            <h3 className="font-semibold">Manila Lakans</h3>
            <TeamColorPalette team="manila-lakans" />
          </ConferenceTheme>
          <ConferenceTheme theme="acl">
            <div data-appearance="dark" className="space-y-4 rounded-card bg-surface p-4 text-foreground">
              <h3 className="font-semibold">Bangkok Emeralds</h3>
              <TeamColorPalette team="bangkok-emeralds" locale="th" />
            </div>
          </ConferenceTheme>
        </div>
        <TeamTheme team="manila-lakans" className="space-y-3 rounded-card bg-team-primary p-4 text-team-on-primary">
          <h3 className="font-semibold">Manila Lakans</h3>
          <TeamTheme team="bangkok-emeralds" className="rounded-default bg-team-primary p-3 text-team-on-primary">
            Bangkok Emeralds
          </TeamTheme>
          <p className="bg-team-primary text-team-on-primary">Manila Lakans</p>
        </TeamTheme>
      </section>
    </Container>
  );
}
