import type { ReactNode } from "react";
import type { Theme } from "@/constants/theme";

type ConferenceThemeProps = {
  theme: Theme;
  children: ReactNode;
  className?: string;
};

export function ConferenceTheme({
  theme,
  children,
  className,
}: ConferenceThemeProps) {
  return (
    <div data-theme={theme} className={className}>
      {children}
    </div>
  );
}
