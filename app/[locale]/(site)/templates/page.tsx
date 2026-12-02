import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";

import { SiteButton as Button } from "@/components/site-button";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { Container } from "@/components/container";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { MarketingFeatureCard } from "@/components/marketing/feature-card";
import {
  MarketingPill,
  MarketingPillList,
} from "@/components/marketing/pill-list";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingFaq } from "@/components/marketing/faq";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import styles from "@/components/templates/templates-index.module.css";

const metadata: Metadata = {
  title: "Next.js SaaS Templates",
  description:
    "Premium Next.js SaaS templates for AI products, analytics platforms, developer tools, and startup launches. Full source code, commercial usage, SEO foundations, and production-shaped UI built for modern SaaS applications.",
  alternates: {
    canonical: "/templates",
  },
  openGraph: {
    title: "Next.js SaaS Templates",

    description:
      "Launch polished SaaS and AI products faster with premium Next.js templates, production-ready UI, SEO foundations, and commercial-ready source code.",
    url: "/templates",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Next.js SaaS Templates",
    description:
      "Premium templates built for modern SaaS, AI, analytics, and developer products.",
    images: ["/seo/twitter-main.png"],
  },
};

const template = {
  name: "NA-AI Landing",
  product: PRODUCT_DISPLAY["na-ai-landing"],
  href: "/templates/na-ai-landing",
  demoUrl: "https://na-ai.pycolors.io",
} as const;

const previews = [
  {
    mode: "dark",
    label: "Dark",
    src: "/templates/na-ai/na-ai-analytics-workspace-dark.webp",
  },
  {
    mode: "light",
    label: "Light",
    src: "/templates/na-ai/na-ai-analytics-workspace-light.webp",
  },
] as const;

const highlights = [
  "Hero, features, pricing and FAQ sections",
  "Responsive layouts with dark and light mode",
  "Editable content in TypeScript config files",
  "Metadata, sitemap and robots foundations",
] as const;

const packageSteps = [
  {
    title: "Start with the source",
    description:
      "Download the Next.js project and setup documentation. Run it locally and inspect the sections before making changes.",
  },
  {
    title: "Make the story yours",
    description:
      "Edit the copy and pricing in TypeScript config files. Replace sample testimonials, metrics and visuals with your own content.",
  },
  {
    title: "Connect and publish",
    description:
      "Connect your contact form to a service, review metadata and links, then deploy with your preferred hosting provider.",
  },
] as const;

const templateFaqs = [
  {
    question: "Is this a complete SaaS application?",
    answer:
      "NA-AI Landing is a frontend marketing template. Its charts, pricing and product visuals are presentation examples. Authentication, databases, backend APIs, Stripe billing and email delivery are not included.",
    links: [{ href: "/starters", label: "Compare SaaS starters" }],
  },
  {
    question: "What do I receive after purchase?",
    answer:
      "You receive the template source code and setup documentation in a ZIP. After payment is confirmed and delivery is processed, use the access link sent to your checkout email. Purchase recovery is available if you need to recover access.",
    links: [
      { href: "/orders/recover", label: "Recover a purchase" },
      { href: "/orders/support", label: "Get purchase support" },
    ],
  },
  {
    question: "Where can I check commercial usage and purchase terms?",
    answer:
      "Review the PyColors license for permitted use, client projects and source redistribution restrictions. The terms describe the conditions of purchase for digital products.",
    links: [
      { href: "/license", label: "Read the license" },
      { href: "/terms", label: "Read purchase terms" },
    ],
  },
] as const;

export default function TemplatesPage() {
  const tSite = useCopy();

  return (
    <main id="content" tabIndex={-1} className={styles.page}>
      <div className={styles.catalog}>
        <Container className="marketing-page-intro">
          <MarketingBreadcrumb route="/templates" />
          <PageHero
            data-graphite-intro
            variant="compact"
            composition="original"
            title={tSite("PyColors website templates")}
            titleAccent={tSite("website templates")}
            titleTone="teal"
            description={tSite(
              "Preview the light and dark designs, try the demo and adapt the Next.js source to your SaaS product.",
            )}
            className={styles.hero}
            actionsClassName="items-center"
            actions={
              <Button asChild variant="outline" className={styles.quietButton}>
                <a href="#templates">
                  {tSite("Explore the template")}
                  <ArrowDown aria-hidden="true" />
                </a>
              </Button>
            }
          />

          <section
            id="templates"
            tabIndex={-1}
            aria-labelledby="template-count"
            data-graphite-panel="surface"
            className={styles.collection}
          >
            <p id="template-count" className={styles.count}>
              {tSite("1 template available")}
            </p>
            <article
              aria-labelledby="na-ai-template-title"
              className={styles.templateCard}
            >
              <div className={styles.productRow}>
                <div className={styles.productCopy}>
                  <p className={styles.productType}>
                    {tSite("Next.js landing page")}
                  </p>
                  <h2 id="na-ai-template-title">{tSite(template.name)}</h2>
                  <p className={styles.description}>
                    {tSite(
                      "A focused landing page for AI, analytics and SaaS products.",
                    )}
                  </p>
                  <div className={styles.actions}>
                    <Button asChild className={styles.mainButton}>
                      <Link href={template.href}>
                        {tSite("View template details")}{" "}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className={styles.quietButton}
                    >
                      <a
                        href={template.demoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {tSite("Open NA-AI live demo")}{" "}
                        <ArrowUpRight aria-hidden="true" />
                        <span className="sr-only">
                          {" "}
                          {tSite(" (opens in a new tab)")}
                        </span>
                      </a>
                    </Button>
                  </div>
                </div>
                <div className={styles.previews}>
                  {previews.map((preview) => (
                    <figure key={preview.mode} className={styles.preview}>
                      <Image
                        src={preview.src}
                        alt={tSite(
                          "NA-AI Landing hero and illustrative analytics preview in {value0} mode",
                          { value0: tSite(preview.mode) },
                        )}
                        width={2880}
                        height={2000}
                        sizes="(min-width: 1440px) 415px, (min-width: 1024px) 29vw, (min-width: 640px) 44vw, 90vw"
                      />
                      <figcaption>
                        {preview.mode === "dark" ? (
                          <Moon aria-hidden="true" />
                        ) : (
                          <Sun aria-hidden="true" />
                        )}
                        {tSite(preview.label)}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>

              <div className={styles.purchaseRow}>
                <div className={styles.price}>
                  <strong>{tSite(template.product.priceLabel)}</strong>
                  <span>{tSite("One-time payment")}</span>
                </div>
                <p>{tSite("Full source ZIP and setup documentation.")}</p>
                <div className={styles.purchaseActions}>
                  <Link href="/license" className={styles.textLink}>
                    {tSite("Read the license")}
                  </Link>
                  <BuyProductButton
                    productSlug={template.product.slug}
                    label={tSite("Buy NA-AI Landing")}
                    loadingLabel={tSite("Opening checkout…")}
                    fullWidth={false}
                    size="sm"
                    variant="outline"
                    className={styles.quietButton}
                  />
                </div>
              </div>
              <details className={styles.scope}>
                <summary>
                  {tSite("Which integrations do I need to add?")}
                </summary>
                <p>
                  {tSite(
                    "This template includes frontend sections. Authentication, database, payment processing and form delivery require your own integrations.",
                  )}
                </p>
              </details>
            </article>
          </section>
        </Container>
      </div>

      <section
        aria-labelledby="template-workflow-title"
        className={styles.guide}
      >
        <Container className={styles.guideLayout}>
          <div>
            <MarketingSectionHeader
              align="left"
              titleId="template-workflow-title"
              title={tSite("From template to launch")}
              className={styles.guideHeading}
            />
            <ol
              className={styles.steps}
              aria-label={tSite("Template launch steps")}
            >
              {packageSteps.map((step) => (
                <li key={step.title}>
                  <MarketingFeatureCard
                    title={tSite(step.title)}
                    description={tSite(step.description)}
                    className={styles.step}
                  />
                </li>
              ))}
            </ol>
            <div className={styles.related}>
              <h3>{tSite("Build beyond the landing page.")}</h3>
              <p>
                {tSite(
                  "Use a template to launch your marketing site. For the application itself, choose a composition or a starter with integrations.",
                )}
              </p>
              <div className={styles.actions}>
                <Link href="/blocks" className={styles.textLink}>
                  {tSite("Blocks")} <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/starters" className={styles.textLink}>
                  {tSite("Compare SaaS starters")}{" "}
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link href="/pricing" className={styles.textLink}>
                  {tSite("Compare all products & pricing")}{" "}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <aside
            className={styles.highlights}
            aria-labelledby="template-inclusions"
          >
            <h3 id="template-inclusions">{tSite("What’s included")}</h3>
            <ul
              aria-label={tSite("NA-AI Landing includes")}
              className={styles.checklist}
            >
              {highlights.map((highlight) => (
                <MarketingCheckItem key={highlight}>
                  {tSite(highlight)}
                </MarketingCheckItem>
              ))}
            </ul>
            <MarketingPillList
              className={styles.stack}
              aria-label={tSite("Template foundations")}
            >
              {["Next.js", "TypeScript", "Tailwind CSS", "PyColors UI"].map(
                (item) => (
                  <MarketingPill key={item}>{tSite(item)}</MarketingPill>
                ),
              )}
            </MarketingPillList>
          </aside>
        </Container>
      </section>

      <section aria-labelledby="templates-faq-title" className={styles.faq}>
        <Container>
          <MarketingFaq
            titleId="templates-faq-title"
            title={tSite("Before you choose.")}
            items={templateFaqs}
          />
        </Container>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/templates", locale);
}
