"use client";

import { useState } from "react";
import { ArrowRight, Check, Link2, PanelsTopLeft } from "lucide-react";
import { Input } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import { useCopy } from "@/lib/i18n/use-copy";
import { brandedDemoHref, type BrandedDemo } from "./branded-demo-link";
import { copyThemeOutput } from "./copy-button";

export function CopyDemoLink({ href }: { href: string | null }) {
  const t = useCopy();
  const [result, setResult] = useState<{ copied: boolean; url: string } | null>(
    null,
  );

  async function copy() {
    if (!href) return;
    const url = new URL(href, window.location.origin).href;
    setResult(null);
    const copied = await copyThemeOutput(url).then(
      (status) => status.kind === "success",
      () => false,
    );
    setResult({ copied, url });
  }

  return (
    <div className="grid min-w-0 gap-1">
      <Button
        type="button"
        variant="outline"
        className="min-h-9"
        disabled={!href}
        onClick={copy}
      >
        {result?.copied ? (
          <Check aria-hidden="true" />
        ) : (
          <Link2 aria-hidden="true" />
        )}
        {t("Copy demo link")}
      </Button>
      <span
        role="status"
        className={
          result?.copied === false
            ? "max-w-60 text-xs text-muted-foreground"
            : "sr-only"
        }
      >
        {result &&
          (result.copied
            ? t("Demo link copied.")
            : t("Copy the link below manually."))}
      </span>
      {result?.copied === false && (
        <Input
          aria-label={t("Demo link")}
          readOnly
          value={result.url}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}

export function BrandedDemoActions({
  state,
  font,
}: Pick<BrandedDemo, "state" | "font">) {
  const t = useCopy();
  const path = brandedDemoHref({ state, font, view: "table" });
  const href = path && t.href(path);
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-subtle bg-surface-muted/40 p-4 sm:px-6 sm:py-5">
      <div className="flex items-start gap-3">
        <PanelsTopLeft className="mt-1 size-4 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold">{t("Preview your brand")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(
              "See your colors and typography on a data table, Projects and a product page.",
            )}
          </p>
          {!href && (
            <p role="status" className="mt-1 text-sm">
              {t("Correct the theme fields to preview or share your demo.")}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-2 max-sm:w-full max-sm:*:grow">
        <Button
          type="button"
          className="min-h-9"
          disabled={!href}
          onClick={() => href && window.location.assign(href)}
        >
          {t("Preview demo")}
          <ArrowRight aria-hidden="true" />
        </Button>
        <CopyDemoLink key={href} href={href} />
      </div>
    </section>
  );
}
