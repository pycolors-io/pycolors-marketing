import type { SVGProps } from "react";
import { cn } from "@pycolors/ui";
import { siteMarkTiles } from "@/lib/brand-identity";
import styles from "./pycolors-mark.module.css";

type PycolorsMarkProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  animated?: boolean;
};

/**
 * The PyColors mark: four building blocks, one carrying colour.
 * Decorative only. Three tiles follow `currentColor`; the accent tile follows
 * `--pycolors-mark-accent`, which defaults to the site palette.
 */
export function PycolorsMark({
  className,
  animated = false,
  ...props
}: Readonly<PycolorsMarkProps>) {
  return (
    <svg
      viewBox="0 0 48 48"
      {...props}
      aria-hidden="true"
      focusable="false"
      data-pycolors-mark=""
      data-animated={animated || undefined}
      className={cn(styles.mark, className)}
    >
      {siteMarkTiles.map(({ x, y, radius, accent }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="20"
          height="20"
          rx={radius}
          data-accent={accent ? "" : undefined}
        />
      ))}
    </svg>
  );
}
