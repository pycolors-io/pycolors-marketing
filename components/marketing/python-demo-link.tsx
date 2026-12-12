"use client";

import { ArrowRight } from "lucide-react";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { useCopy } from "@/lib/i18n/use-copy";
import { proDemoUrl } from "@/lib/pro-demo-url";

export function PythonDemoLink() {
  const tSite = useCopy();
  const href = proDemoUrl();
  if (!href) return null;

  return (
    <div className="not-prose my-6 border-l-2 border-border pl-4 text-sm">
      <p className="leading-6 text-muted-foreground">
        {tSite(
          "See how semantic colors work across a SaaS dashboard. Try light and dark modes without an account. Python and Plotly run separately on your computer.",
        )}
      </p>
      <a
        href={href}
        rel="noreferrer"
        onClick={() =>
          trackMoneyPathEvent({
            event: "python_engagement",
            status: "demo_requested",
          })
        }
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {tSite("Explore the Starter Pro demo")}
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}
