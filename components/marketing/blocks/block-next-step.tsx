import { ArrowRight } from "lucide-react";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { CopyBlockPrompt } from "./copy-block-prompt";
import { createBlockIntegrationPrompt } from "@/lib/blocks/integration-prompt";
import { catalogEntries } from "@/lib/blocks/discovery";
import type { BlockCatalogEntry } from "@/lib/blocks/catalog";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";

export function BlockNextStep({
  blockId,
  inDocs = false,
}: Readonly<{ blockId: BlockCatalogEntry["id"]; inDocs?: boolean }>) {
  const t = useCopy();
  const entry = catalogEntries.find(
    (item) => item.access === "free" && item.id === blockId,
  );

  if (!entry || entry.access !== "free" || !("nextStep" in entry.block))
    return null;

  const {
    id,
    category,
    access,
    pack,
    block: { nextStep },
  } = entry;

  const prompt = createBlockIntegrationPrompt(blockId, t.locale);

  return (
    <div
      data-catalog-id={id}
      className="not-prose grid gap-1 border-t border-border-subtle px-4 py-3"
    >
      {inDocs ? (
        <CatalogMeasurement entries={[{ id, category, access, pack }]} />
      ) : null}
      <Link
        href={nextStep.href}
        data-catalog-action="product"
        data-catalog-product={nextStep.product}
        className="inline-flex min-h-10 w-fit max-w-full items-center gap-2 rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{t(nextStep.label)}</span>
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </Link>
      <p className="text-sm leading-6 text-muted-foreground">
        {t(nextStep.description)}
      </p>
      {prompt ? <CopyBlockPrompt prompt={prompt} /> : null}
    </div>
  );
}
