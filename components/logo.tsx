"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";

import { cn } from "@pycolors/ui";

import { PycolorsMark } from "@/components/brand/pycolors-mark";

export function Logomark() {
  return (
    <PycolorsMark
      className="size-6 shrink-0 text-foreground"
      width="24"
      height="24"
      data-brand-symbol=""
    />
  );
}

function BrandSignature({ standalone = false }: { standalone?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 text-foreground",
        standalone ? "text-[22px]" : "text-[20px]",
      )}
      style={{
        fontFamily: '"Plus Jakarta Sans", ui-sans-serif, sans-serif',
        fontWeight: 650,
        letterSpacing: "-0.045em",
        lineHeight: 1,
      }}
      data-brand-wordmark
    >
      Pycolors
    </span>
  );
}

export function Logo({
  variant = "default",
  href,
  showSymbol = true,
}: {
  readonly href?: string;
  readonly variant?: "default" | "docs";
  readonly showSymbol?: boolean;
}) {
  const tSite = useCopy();

  const isDocs = variant === "docs";

  return (
    <Link
      href={href ?? (isDocs ? "/docs" : "/")}
      aria-label={tSite(isDocs ? "PyColors Docs" : "PyColors")}
      className={cn(
        "group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {showSymbol && (
        <span className="inline-flex size-[22px] shrink-0 [&>svg]:size-full">
          <Logomark />
        </span>
      )}
      <BrandSignature standalone={!showSymbol} />
      <span className="sr-only">{tSite("PyColors")}</span>
      {isDocs ? (
        <span className="inline-flex h-5 shrink-0 items-center rounded border border-border-subtle bg-transparent px-1.5 text-[11px] font-medium leading-none tracking-normal text-muted-foreground">
          {tSite("Docs")}
        </span>
      ) : null}
    </Link>
  );
}
