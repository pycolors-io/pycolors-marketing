"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";

import { cn } from "@pycolors/ui";

import { MARKETING_BRAND } from "@/lib/brand-identity";

export function Logomark() {
  return (
    <svg
      viewBox={MARKETING_BRAND.symbol.viewBox}
      className="size-6 shrink-0 text-foreground"
      width="24"
      height="24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      data-brand-symbol
    >
      <path
        d={MARKETING_BRAND.symbol.path}
        transform={MARKETING_BRAND.symbol.transform}
        fill="currentColor"
        fillRule={MARKETING_BRAND.symbol.fillRule}
      />
    </svg>
  );
}
function BrandSignature() {
  return (
    <svg
      viewBox={MARKETING_BRAND.viewBox}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className="h-[18px] w-auto shrink-0 text-foreground"
    >
      <g transform={MARKETING_BRAND.mark.transform}>
        <path d={MARKETING_BRAND.mark.signaturePath} fill="currentColor" />
      </g>
      <g
        transform={MARKETING_BRAND.wordmark.transform}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={MARKETING_BRAND.wordmark.strokeWidth}
        strokeLinejoin="round"
      >
        {MARKETING_BRAND.wordmark.paths.map((path) => (
          <path key={path.transform} d={path.d} transform={path.transform} />
        ))}
      </g>
    </svg>
  );
}

export function Logo({
  variant = "default",
  href,
}: {
  readonly href?: string;
  readonly variant?: "default" | "docs";
}) {
  const tSite = useCopy();

  const isDocs = variant === "docs";

  return (
    <Link
      href={href ?? (isDocs ? "/docs" : "/")}
      aria-label={tSite(isDocs ? "PyColors Docs" : "PyColors")}
      className={cn(
        "group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-[4px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <span className="inline-flex size-6 shrink-0">
        <Logomark />
      </span>
      <BrandSignature />
      <span className="sr-only">{tSite("PyColors")}</span>
      {isDocs ? (
        <span className="inline-flex h-5 shrink-0 items-center rounded border border-border-subtle bg-transparent px-1.5 text-[11px] font-medium leading-none tracking-normal text-muted-foreground">
          {tSite("Docs")}
        </span>
      ) : null}
    </Link>
  );
}
