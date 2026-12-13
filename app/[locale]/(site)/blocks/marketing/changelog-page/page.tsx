import { ArrowDown, ArrowLeft, Code2 } from "lucide-react";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import { BlockCatalogPreview } from "@/components/marketing/blocks/block-catalog-preview";
import { BlockShowcaseTabs } from "@/components/marketing/blocks/block-showcase-tabs";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import { PageHero } from "@/components/marketing/page-hero";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { CHANGELOG_BLOCK, changelogShowcaseHref } from "@/lib/blocks/catalog";
import { readBlockSource } from "@/lib/blocks/source.server";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { getCopy } from "@/lib/i18n/server-copy";
import discovery from "../../discovery.module.css";
import framed from "../../blocks-framed.module.css";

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
    <main
      id="content"
      tabIndex={-1}
      data-catalog-id={CHANGELOG_BLOCK.id}
      className={cn(
        "focus:outline-none",
        frame.page,
        frame.medium,
        framed.page,
      )}
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <Breadcrumb
                items={[
                  { label: "Home", href: t.href("/") },
                  { label: "Blocks", href: t.href("/blocks") },
                  {
                    label: "Changelog page",
                    href: t.href(changelogShowcaseHref),
                  },
                ]}
              />
            </div>
            <PageHero
              data-graphite-intro
              variant="compact"
              className={framed.pageHero}
              badges={[
                { label: "PyColors Blocks" },
                { label: "Public source" },
              ]}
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
                    <Link
                      href={CHANGELOG_BLOCK.href}
                      data-catalog-action="guide"
                    >
                      {t("Integration guide")}
                    </Link>
                  </MarketingLinkButton>
                </MarketingActionGroup>
              }
            />
            <nav
              className={cn(discovery.detailNav, framed.detailNav)}
              aria-label={t("Block categories")}
            >
              <Link href="/blocks/data" className={frame.textLink}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {t(CHANGELOG_BLOCK.category)}
              </Link>
              <Link
                href={`${CHANGELOG_BLOCK.href}#copy-source`}
                className={frame.textLink}
              >
                <Code2 className="size-3.5" aria-hidden="true" />{" "}
                {t("View source")}
              </Link>
            </nav>
          </header>
          <section
            id="preview"
            aria-label={t("Changelog page")}
            className={cn(frame.band, framed.showcase)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <BlockShowcaseTabs
              blockId={CHANGELOG_BLOCK.id}
              data-graphite-panel
              preview={<BlockCatalogPreview blockId="changelog-page" />}
              previewHref={t.href(`/blocks/${CHANGELOG_BLOCK.id}/preview`)}
              sourceHref={t.href(`${CHANGELOG_BLOCK.href}#copy-source`)}
              source={readBlockSource(CHANGELOG_BLOCK)}
            />
          </section>
          <div className={cn(frame.band, framed.backRow)}>
            <Link href="/blocks#block-catalog" className={frame.textLink}>
              {t("Back to the Blocks catalog")}
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
