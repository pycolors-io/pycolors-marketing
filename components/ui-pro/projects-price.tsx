import { useCopy } from "@/lib/i18n/use-copy";

export function ProjectsPrice() {
  const t = useCopy();

  return (
    <div className="space-y-1">
      <p className="leading-tight">
        <span className="text-[clamp(2.5rem,5vw,3.5rem)] leading-none font-semibold tracking-[-0.055em] tabular-nums">
          {t("€118.80")}
        </span>{" "}
        <span className="text-sm font-medium text-muted-foreground">
          {t("including VAT in France")}
        </span>
      </p>
      <p className="text-sm text-muted-foreground">
        {t("€99 excluding tax")} · {t("One-time payment")}
      </p>
      <p className="text-sm text-muted-foreground">
        {t("Tax is calculated from your billing address at checkout.")}
      </p>
    </div>
  );
}
