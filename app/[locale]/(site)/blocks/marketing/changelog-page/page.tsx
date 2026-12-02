import { ArrowDown } from "lucide-react";
import { Container } from "@/components/container";
import { BlockCatalogPreview } from "@/components/marketing/blocks/block-catalog-preview";
import { BlockShowcaseTabs } from "@/components/marketing/blocks/block-showcase-tabs";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { CHANGELOG_BLOCK, changelogShowcaseHref } from "@/lib/blocks/catalog";
import { readBlockSource } from "@/lib/blocks/source.server";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { getCopy } from "@/lib/i18n/server-copy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return localizePageMetadata(
    { title: "Changelog blocks", description: CHANGELOG_BLOCK.description },
    changelogShowcaseHref,
    (await params).locale,
  );
}

export default async function ChangelogShowcasePage() {
  const t = await getCopy();
  return (
    <main id="content" tabIndex={-1} data-catalog-id={CHANGELOG_BLOCK.id}>
      <Container className="marketing-page-intro pb-16">
        <Breadcrumb
          items={[
            { label: "Home", href: t.href("/") },
            { label: "Blocks", href: t.href("/blocks") },
            { label: "Changelog page", href: t.href(changelogShowcaseHref) },
          ]}
        />
        <PageHero
          data-graphite-intro
          variant="compact"
          className="py-9 sm:py-12"
          badges={[{ label: "PyColors Blocks" }, { label: "Public source" }]}
          title="Make every release easy to discover."
          titleAccent={t("every release")}
          description="A featured release, followed by a quiet timeline. Preview the page and copy the React source into your app."
          actions={
            <MarketingActionGroup align="center">
              <MarketingLinkButton>
                <a href="#preview" data-catalog-action="demo">
                  {t("Try the changelog")}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href={CHANGELOG_BLOCK.href} data-catalog-action="guide">
                  {t("Integration guide")}
                </Link>
              </MarketingLinkButton>
            </MarketingActionGroup>
          }
        />
        <MarketingSectionShell
          id="preview"
          spacing="compact"
          aria-label="Changelog page"
          className="scroll-mt-24"
        >
          <BlockShowcaseTabs
            data-graphite-panel
            preview={<BlockCatalogPreview blockId="changelog-page" />}
            previewHref={t.href(`/blocks/${CHANGELOG_BLOCK.id}/preview`)}
            source={readBlockSource(CHANGELOG_BLOCK)}
          />
        </MarketingSectionShell>
        <Link
          href="/blocks#block-catalog"
          className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
        >
          {t("Back to the Blocks catalog")}
        </Link>
      </Container>
    </main>
  );
}
