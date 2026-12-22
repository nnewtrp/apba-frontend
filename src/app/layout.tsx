import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Navigation } from "@/components/navigation/navigation";
import { APBA_MOCK_CLOCK } from "@/constants/mock-clock";
import { formatCalendarDate } from "@/utils/games";
import en from "../../messages/en.json";
import "@/styles/globals.css";

const barlowCondensed = localFont({
  src: [
    { path: "../../public/fonts/barlow-condensed-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-700-italic.woff2", weight: "700", style: "italic" },
    { path: "../../public/fonts/barlow-condensed-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-900-normal.woff2", weight: "900", style: "normal" },
    { path: "../../public/fonts/barlow-condensed-latin-900-italic.woff2", weight: "900", style: "italic" },
    { path: "../../public/fonts/barlow-condensed-latin-800-italic.woff2", weight: "800", style: "italic" },
  ],
  variable: "--barlow-condensed",
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "sans-serif"],
  preload: false,
});

const inter = localFont({
  src: "../../public/fonts/inter-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--inter",
  fallback: ["system-ui", "sans-serif"],
});

const robotoMono = localFont({
  src: "../../public/fonts/roboto-mono-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--roboto-mono",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "monospace"],
  preload: false,
});

export const metadata: Metadata = {
  title: en.home.title,
  icons: {
    icon: {
      url: "/leagues/apba/symbol/official/64.png",
      sizes: "64x64",
      type: "image/png",
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="apba"
      className={`${barlowCondensed.variable} ${inter.variable} ${robotoMono.variable}`}
    >
      <body>
        <Suspense>
          <Navigation />
        </Suspense>
        {children}
        <footer className="mt-auto bg-footer py-4 text-footer-foreground">
          <div className="content-container flex flex-wrap justify-between gap-x-4 gap-y-1 text-caption max-tablet-portrait:flex-col">
            <p>All content on this site is AI-generated.</p>
            <p>
              Mock date · <time dateTime={APBA_MOCK_CLOCK.currentDate}>
                {formatCalendarDate(APBA_MOCK_CLOCK.currentDate, "en", { dateStyle: "long" })}
              </time>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
