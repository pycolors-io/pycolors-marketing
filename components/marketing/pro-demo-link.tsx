"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import type { ComponentProps, ReactNode } from "react";
import { track } from "@vercel/analytics";
import { proDemoUrl } from "@/lib/pro-demo-url";
import { SiteButton } from "@/components/site-button";
import type { AppearancePalette } from "@/lib/appearance-contract";

export function ProDemoLink({
  children = "Explore demo",
  appearance = "button",
  destination = "/dashboard",
  variant = "outline",
  palette,
}: Readonly<{
  children?: ReactNode;
  appearance?: "button" | "text";
  destination?: string;
  variant?: ComponentProps<typeof SiteButton>["variant"];
  /** Opens the demo with this Theme Builder palette applied. */
  palette?: AppearancePalette;
}> = {}) {
  const tSite = useCopy();

  const href = proDemoUrl(destination, palette);
  if (!href) return null;
  const link = (
    <a
      href={href}
      onClick={() => {
        try {
          track("marketing_to_pro_demo_clicked");
        } catch {
          /* Optional analytics. */
        }
      }}
      className={
        appearance === "text"
          ? "inline-flex min-h-11 items-center gap-2 text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          : undefined
      }
    >
      {tSite(children)}
    </a>
  );
  return appearance === "text" ? (
    link
  ) : (
    <SiteButton asChild variant={variant} size="lg">
      {tSite(link)}
    </SiteButton>
  );
}
