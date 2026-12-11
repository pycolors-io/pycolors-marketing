import type { ReactNode } from "react";
import { cn } from "@pycolors/ui";
import styles from "./hero-band.module.css";

type MarketingHeroBandProps = Readonly<{
  children: ReactNode;
  tone?: "cool" | "warm";
  className?: string;
  "data-graphite-intro"?: boolean | "inset";
  "data-graphite-split"?: boolean | "inset";
}>;

/** A full-width atmosphere around server-rendered, caller-owned hero content. */
export function MarketingHeroBand({
  children,
  tone = "cool",
  className,
  ...surfaceAttributes
}: MarketingHeroBandProps) {
  return (
    <div
      {...surfaceAttributes}
      className={cn(styles.band, className)}
      data-marketing-hero={tone}
      data-hero-surface="diffuse"
    >
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
