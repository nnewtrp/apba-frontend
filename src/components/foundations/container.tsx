import type { ComponentProps } from "react";

type ContainerProps = ComponentProps<"div"> & {
  as?: "div" | "main" | "section" | "article" | "header" | "footer" | "nav";
};

export function Container({ as: Element = "div", className = "", ...props }: ContainerProps) {
  return <Element {...props} className={`content-container ${className}`} />;
}
