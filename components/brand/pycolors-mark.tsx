import type { SVGProps } from "react";
import { cn } from "@pycolors/ui";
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
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <rect x="26" y="2" width="20" height="20" rx="10" data-accent="" />
      <rect x="2" y="26" width="20" height="20" rx="5" />
      <rect x="26" y="26" width="20" height="20" rx="5" />
    </svg>
  );
}
