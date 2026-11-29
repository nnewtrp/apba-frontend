import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";

type IconButtonProps = Omit<ButtonProps, "aria-label" | "children"> & {
  "aria-label": string;
  children: ReactNode;
};

export function IconButton({ children, className = "", ...props }: IconButtonProps) {
  return (
    <Button {...props} className={`button-icon ${className}`}>
      <span aria-hidden="true" className="inline-flex">
        {children}
      </span>
    </Button>
  );
}
