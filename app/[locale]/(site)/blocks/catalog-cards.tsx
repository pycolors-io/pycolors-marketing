import { pageForBlock, pageHref } from "@/lib/saas-pages";
import { Badge } from "@pycolors/ui";
import { ArrowRight, ArrowUpRight, Eye } from "lucide-react";
import { BlockCatalogExample } from "@/components/marketing/blocks/block-catalog-example";
import { BlockCatalogPreview } from "@/components/marketing/blocks/block-catalog-preview";
import { BlockNextStep } from "@/components/marketing/blocks/block-next-step";
import { BlockShowcaseTabs } from "@/components/marketing/blocks/block-showcase-tabs";
import styles from "@/components/marketing/catalogue-hub.module.css";
import presentation from "@/components/marketing/presentation.module.css";
import type { CatalogEntry } from "@/lib/blocks/discovery";
import { readBlockSource } from "@/lib/blocks/source.server";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { CompositionThumbnail } from "../ui-pro/composition-thumbnail";
import discovery from "./discovery.module.css";

const cardActionClassName =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-[5px] border border-border-subtle bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-border hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

export function BlockCatalogCard({
  entry,
  lead,
  headingLevel = 4,
}: Readonly<{
  entry: Extract<CatalogEntry, { access: "free" }>;
  lead: boolean;
  headingLevel?: 3 | 4;
}>) {
  const tSite = useCopy();
  const { block } = entry;
  const blockId = block.id.split("/")[1];
  const source = readBlockSource(block);
  const page = pageForBlock(block.id);
  const Heading = headingLevel === 3 ? "h3" : "h4";

  return (
    <article
      id={`block-${blockId}`}
      className="space-y-4 scroll-mt-24"
      data-catalog-id={entry.id}
      data-catalog-access={entry.access}
      data-catalog-category={entry.category}
      data-category-example={lead ? "lead" : undefined}
      data-mono-accent="blocks"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <p className={discovery.meta}>
            {tSite("Free")} ·{" "}
            <Link
              href={`${entry.guideHref}#copy-source`}
              className={discovery.sourceShortcut}
              data-catalog-action="source"
            >
              {tSite("Public source")}{" "}
              <ArrowUpRight className="size-3" aria-hidden="true" />
              <span className="sr-only"> — {tSite(block.title)}</span>
            </Link>
          </p>
          <Heading className="text-lg font-semibold tracking-subheading sm:text-xl">
            <Link
              href={entry.href}
              data-catalog-action="entry"
              className={styles.blockTitleLink}
              data-mono-product-link
            >
              {tSite(block.title)} <ArrowUpRight aria-hidden="true" />
            </Link>
          </Heading>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
            {tSite(block.description)}
          </p>
          {page && (
            <Link
              href={pageHref(page)}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              {tSite("See this block in {value0}", {
                value0: tSite(page.title),
              })}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>

        <Link
          aria-label={tSite("Open {value0} documentation", {
            value0: tSite(block.title),
          })}
          className={cardActionClassName}
          data-catalog-action="guide"
          href={entry.guideHref}
        >
          {tSite("Documentation")}{" "}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <BlockCatalogExample
        lead={lead}
        title={tSite(block.title)}
        links={{
          preview: tSite.href(entry.demoHref),
          source: tSite.href(`${entry.guideHref}#copy-source`),
        }}
      >
        <BlockShowcaseTabs
          blockId={block.id}
          preview={
            <BlockCatalogPreview
              blockId={blockId}
              headingLevel={headingLevel === 3 ? 4 : 5}
            />
          }
          previewHref={tSite.href(entry.demoHref)}
          sourceHref={tSite.href(`${entry.guideHref}#copy-source`)}
          source={source}
          sourceFooter={<BlockNextStep blockId={block.id} />}
        />
      </BlockCatalogExample>
    </article>
  );
}

export function ProCatalogCard({
  entry,
  headingLevel = 4,
}: Readonly<{
  entry: Extract<CatalogEntry, { access: "pro" }>;
  headingLevel?: 3 | 4;
}>) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const tSite = useCopy();
  const composition = entry.composition;
  return (
    <article
      id={`block-${entry.id}`}
      className={discovery.proCard}
      data-mono-accent="projects"
      data-catalog-id={entry.id}
      data-catalog-access={entry.access}
      data-catalog-category={entry.category}
      data-catalog-pack={entry.pack}
    >
      <div className={discovery.proMedia}>
        <span className={discovery.cardBar}>
          <span className={discovery.availability} id={`${entry.id}-access`}>
            <Badge
              variant="outline"
              size="sm"
              className={presentation.proBadge}
            >
              {tSite("Pro")}
            </Badge>{" "}
            {tSite("Source licence")}
          </span>
          <Link
            className={discovery.previewAction}
            href={entry.demoHref}
            data-catalog-action="demo"
            aria-label={`${tSite("Preview")} — ${tSite(entry.title)}`}
            aria-describedby={`${entry.id}-access`}
          >
            <Eye aria-hidden="true" /> {tSite("Preview")}
          </Link>
        </span>
        <CompositionThumbnail
          entry={composition}
          locale={tSite.locale}
          alt={tSite(composition.cardPreview?.alt ?? composition.alt)}
        />
      </div>
      <div className={discovery.cardBody}>
        <Heading>
          <Link
            href={entry.href}
            data-catalog-action="entry"
            data-mono-product-link
          >
            {tSite(entry.title)} <ArrowUpRight aria-hidden="true" />
          </Link>
        </Heading>
        <p>{tSite(entry.description)}</p>
        <Link
          href={entry.packHref}
          data-catalog-action="product"
          data-catalog-product="projects"
        >
          {tSite("Projects pack")} <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
