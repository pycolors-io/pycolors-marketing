import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { localizedHref } from "@/lib/i18n/routing";
import { getCopy } from "@/lib/i18n/server-copy";
import * as React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { DocsBody, DocsPage } from "fumadocs-ui/page";

import { getPageImage, source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";
import { DocsPageShell } from "@/components/shells/docs-page-shell";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { catalogEntries } from "@/lib/blocks/discovery";
import {
  integrationGuide,
  type IntegrationGuide,
} from "@/lib/blocks/measurement";
import type { BlockCatalogEntry } from "@/lib/blocks/catalog";
import { DocsPageFooter } from "@/components/docs/docs-page-footer";
import { DocsPageHeader } from "@/components/docs/docs-page-header";
import { DocsPageActions } from "@/components/docs/docs-page-actions";
import { UiExplorerLink } from "@/components/docs/ui-explorer-link";
import { formatDate } from "@/lib/format-date";
import { getPrevNextFromTree } from "@/lib/docs-navigation";
import { createDocsMetadata } from "@/lib/seo/docs";

type MDXContentProps = {
  components?: ReturnType<typeof getMDXComponents>;
};

const guideExamples: Record<IntegrationGuide, BlockCatalogEntry["id"][]> = {
  kanban: ["data/data-table"],
  invitations: ["account/workspace-invitations", "account/workspace-members"],
  billing: ["commerce/billing-overview"],
};

function getBreadcrumbs(locale: string, slug: string[] = []) {
  const items: { label: string; href?: string }[] = [
    { label: "Docs", href: "/docs" },
  ];
  for (const [index, segment] of slug.entries()) {
    const parent =
      index < slug.length - 1
        ? source.getPage(slug.slice(0, index + 1), locale)
        : undefined;
    items.push({
      label:
        segment === "ui"
          ? "UI"
          : segment
              .replaceAll("-", " ")
              .replace(/\b\w/g, (char) => char.toUpperCase()),
      href: parent?.url,
    });
  }
  return items;
}

function getFooterCta(slug?: string[]) {
  const path = slug?.join("/") ?? "";

  if (path.startsWith("starter-pro")) {
    return {
      ctaLabel: "View pricing",
      ctaHref: "/pricing",
      ctaTitle: "Choose the right starting point",
      ctaDescription:
        "Compare what is included before choosing a product for your project.",
    };
  }

  if (path.startsWith("starter")) {
    return {
      ctaLabel: "Explore Starter Pro",
      ctaHref: "/starters/pro",
      ctaTitle: "Ready to connect real services?",
      ctaDescription:
        "Review the authentication, billing, and backend foundation included in Starter Pro.",
    };
  }

  if (path.startsWith("patterns")) {
    return {
      ctaLabel: "See Starter Pro",
      ctaHref: "/docs/starter-pro",
      ctaTitle: "Connect your interface to an application",
      ctaDescription:
        "Explore how Starter Pro brings product screens together with authentication and billing.",
    };
  }

  if (path.startsWith("ui")) {
    return {
      ctaLabel: "Explore Patterns",
      ctaHref: "/docs/patterns",
      ctaTitle: "Put these components to work",
      ctaDescription:
        "Follow patterns for forms, data views, and feedback in a complete product flow.",
    };
  }

  return {
    ctaLabel: "Explore Starter Free",
    ctaHref: "/docs/starter",
    ctaTitle: "Explore a complete frontend",
    ctaDescription:
      "See how components and blocks fit together in Starter Free, with demo data and product flows.",
  };
}

export default async function Page(
  props: PageProps<"/[locale]/docs/[[...slug]]">,
) {
  const tSite = await getCopy();

  const params = await props.params;
  const page = source.getPage(params.slug, params.locale);
  const breadcrumbs = getBreadcrumbs(params.locale, params.slug);

  if (!page) notFound();

  const MdxContent = page.data.body as React.ComponentType<MDXContentProps>;
  const isDocsHome = !params.slug?.length;
  const showDefaultHeader = page.data.hero !== true;
  const footerCta = getFooterCta(params.slug);
  const guide = integrationGuide(page.url);
  const examples = guide
    ? catalogEntries
        .filter(
          (entry) =>
            entry.access === "free" && guideExamples[guide].includes(entry.id),
        )
        .map(({ id, category, access, pack }) => ({
          id,
          category,
          access,
          pack,
        }))
    : [];

  const { previous, next } = getPrevNextFromTree(
    source.getPageTree(params.locale),
    page.url,
  );

  const toc =
    Array.isArray(page.data.toc) && page.data.toc.length > 0
      ? page.data.toc.filter((item) => item.depth <= 2)
      : [];

  // An empty TOC keeps Fumadocs' desktop column reserved on the home,
  // so navigating to an article does not move the content horizontally.
  return (
    <DocsPage
      toc={isDocsHome ? [] : toc}
      full={page.data.full}
      tableOfContent={{ enabled: true }}
      breadcrumb={{ enabled: false }}
      tableOfContentPopover={isDocsHome ? { enabled: false } : undefined}
      footer={{
        enabled: !isDocsHome,
        component: (
          <DocsPageFooter
            previous={previous}
            next={next}
            {...footerCta}
            showCta={!guide}
            showFeedback
            pageTitle={tSite(page.data.title)}
            pageUrl={page.url}
          />
        ),
      }}
    >
      <DocsCommercialLinks page={page.url} locale={tSite.locale} />
      {guide ? <CatalogMeasurement entries={examples} /> : null}
      <DocsPageShell full={page.data.full}>
        {showDefaultHeader ? (
          <DocsPageHeader
            title={tSite(page.data.title)}
            description={tSite(page.data.description)}
            lastUpdated={formatDate(page.data.lastUpdated, tSite.locale)}
            appliesTo={page.data.appliesTo}
            breadcrumbs={breadcrumbs}
          />
        ) : null}

        {!isDocsHome ? (
          <DocsPageActions
            markdownUrl={
              "/api/docs/markdown?" +
              new URLSearchParams({
                slug: params.slug?.join("/") ?? "",
                locale: params.locale,
              }).toString()
            }
          />
        ) : null}

        <UiExplorerLink slug={params.slug} toc={page.data.toc} />

        <DocsBody className="docs-prose">
          <MdxContent
            components={getMDXComponents({
              a: createRelativeLink(source, page, ({ href, ...props }) => {
                const path = href?.split(/[?#]/)[0];
                const example = examples.find(
                  ({ id }) =>
                    path && localizedHref(path, "en") === `/docs/blocks/${id}`,
                );
                return (
                  <Link
                    href={href ?? "#"}
                    {...props}
                    data-catalog-action={example ? "entry" : undefined}
                    data-catalog-id={example?.id}
                  />
                );
              }),
            })}
          />
        </DocsBody>
      </DocsPageShell>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams("slug", "locale");
}

export async function generateMetadata(
  props: PageProps<"/[locale]/docs/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug, params.locale);

  if (!page) notFound();

  return localizePageMetadata(
    createDocsMetadata({
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      image: getPageImage(page).url,
      locale: params.locale === "fr" ? "fr" : "en",
    }),
    page.url,
    params.locale,
  );
}
