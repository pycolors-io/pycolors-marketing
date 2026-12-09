import { useCopy } from "@/lib/i18n/use-copy";

export function ProjectsPrice() {
  const t = useCopy();

  return (
    <div className="space-y-1">
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[clamp(2.5rem,5vw,3.5rem)] leading-none font-semibold tracking-[-0.055em] tabular-nums">
          {t("€99")}
        </span>{" "}
        <span className="text-sm font-medium text-muted-foreground">
          {t("excluding tax")}
        </span>
      </p>
      <p className="text-sm text-muted-foreground">{t("One-time payment")}</p>
    </div>
  );
}
