import { ArrowUpRight } from "lucide-react";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";

export function PythonGuideLink() {
  const tSite = useCopy();
  return (
    <Link
      href="/docs/ui/theming#generate-a-plotly-report"
      target="_blank"
      rel="noopener noreferrer"
      prefetch={false}
      onClick={() =>
        trackMoneyPathEvent({
          event: "python_engagement",
          status: "guide_requested",
        })
      }
      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {tSite("Create your first Python chart with Plotly")}
      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{tSite("(opens in a new tab)")}</span>
    </Link>
  );
}
