"use client";

import { useState } from "react";
import { Button } from "@/components/foundations/button";

type CopyTeamColorProps = {
  hex: string;
  copy: string;
  copied: string;
  copyError: string;
};

export function CopyTeamColor({ hex, copy, copied, copyError }: CopyTeamColorProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copyHex() {
    try {
      await navigator.clipboard.writeText(hex);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <Button variant="secondary" size="sm" onClick={copyHex} aria-label={`${copy} ${hex}`}>
        {copy}
      </Button>
      <p role="status" className="mt-1 text-caption text-muted-foreground">
        {status === "copied" && copied}
        {status === "error" && copyError}
      </p>
    </div>
  );
}
