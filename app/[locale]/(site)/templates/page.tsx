import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileArchive,
  SlidersHorizontal,
  LayoutTemplate,
} from "lucide-react";

import { Badge, cn } from "@pycolors/ui";
import heroSurface from "@/components/marketing/hero-surface.module.css";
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
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import chapterStyles from "@/components/marketing/presentation.module.css";
import { MarketingResourceCard } from "@/components/marketing/resource-card";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { TemplateColorPreview } from "@/components/templates/template-color-preview";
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
    number: "01",
    phase: "Download",
    title: "Start with the source",
    description:
      "Download the Next.js project and setup documentation. Run it locally and inspect the sections before making changes.",
    icon: FileArchive,
  },
  {
    number: "02",
    phase: "Customize",
    title: "Make the story yours",
    description:
      "Edit the copy and pricing in TypeScript config files. Replace sample testimonials, metrics and visuals with your own content.",
    icon: Code2,
  },
  {
    number: "03",
    phase: "Publish",
    title: "Connect and publish",
    description:
      "Connect your contact form to a service, review metadata and links, then deploy with your preferred hosting provider.",
    icon: SlidersHorizontal,
  },
] as const;

function WorkflowPreview({
  step,
}: Readonly<{ step: (typeof packageSteps)[number] }>) {
  const tSite = useCopy();

  return (
    <div className={styles.workflowPreview} aria-hidden="true">
      <div className={styles.previewWindow}>
        <div className={styles.windowBar}>
          <step.icon className="size-3.5" />
          <span>
            {tSite(
              step.number === "01"
                ? "na-ai-landing/"
                : step.number === "02"
                  ? "Content & appearance"
                  : "Before you publish",
            )}
          </span>
          <span className={styles.windowDot} />
        </div>
        {step.number === "01" ? (
          <div className={styles.fileRows}>
            <div>
              <code>src/app/</code>
              <span>{tSite("Pages")}</span>
            </div>
            <div>
              <code>src/@data/</code>
              <span>{tSite("Content")}</span>
            </div>
            <div>
              <code>src/components/</code>
              <span>{tSite("Sections")}</span>
            </div>
          </div>
        ) : step.number === "02" ? (
          <div className={styles.brandPreview}>
            <div className="space-y-2">
              <span className="text-[10px] text-muted-foreground">
                {tSite("Your product")}
              </span>
              <div className={styles.brandHeadline} />
              <div className={styles.brandSubline} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className={styles.brandAction} />
              <span className={styles.swatches}>
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        ) : (
          <div className={styles.fileRows}>
            <div>
              <span>{tSite("Content & links")}</span>
              <span>{tSite("Review")}</span>
            </div>
            <div>
              <span>{tSite("Forms & services")}</span>
              <span>{tSite("Connect")}</span>
            </div>
            <div>
              <span>{tSite("Metadata & assets")}</span>
              <span>{tSite("Verify")}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductPathPreview({
  kind,
}: Readonly<{ kind: "blocks" | "starters" }>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        styles.productPreview,
        kind === "starters" && styles.starterPreview,
      )}
    >
      <div className={styles.productWindow}>
        <div className={styles.productWindowBar}>
          <span />
          <span />
          <span />
          <i />
        </div>
        {kind === "blocks" ? (
          <div className={styles.blockTiles}>
            <div>
              <i />
              <span />
              <span />
              <b />
            </div>
            <div>
              <span />
              <div className={styles.miniChart}>
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div>
              <i />
              <span />
              <span />
            </div>
          </div>
        ) : (
          <div className={styles.appCanvas}>
            <div className={styles.appSidebar}>
              <i />
              <span />
              <span />
              <span />
            </div>
            <div className={styles.appContent}>
              <span />
              <div className={styles.metricTiles}>
                <i />
                <i />
                <i />
              </div>
              <div className={styles.appTable}>
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "bg-background text-foreground focus:outline-none",
        styles.page,
      )}
    >
      <Container className="marketing-page-intro pb-16 pt-24 sm:pt-28">
        <MarketingBreadcrumb route="/templates" />
        <div className={heroSurface.surface} data-hero-surface="diffuse">
          <PageHero
            variant="compact"
            align="left"
            contentClassName="mx-0 max-w-3xl"
            badges={[{ label: "Templates", variant: "outline" }]}
            title={tSite("Give your next launch a head start.")}
            description={tSite(
              "Next.js marketing templates with considered layouts, editable source code and the sections your product story needs. Preview the design, explore what's included, then make it yours.",
            )}
            actions={
              <>
                <Button
                  size="lg"
                  asChild
                  className="site-primary-action rounded-[5px] shadow-none"
                >
                  <Link href="#templates">
                    {tSite("Explore the template")}
                    {tSite(" ")}
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  asChild
                  variant="outline"
                  className="rounded-[5px] shadow-none"
                >
                  <a
                    href={template.demoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {tSite("Open NA-AI live demo")}
                    {tSite(" ")}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">
                      {" "}
                      {tSite(" (opens in a new tab)")}
                    </span>
                  </a>
                </Button>
              </>
            }
            extra={
              <MarketingPillList aria-label={tSite("Template foundations")}>
                {["Next.js", "TypeScript", "Tailwind CSS", "PyColors UI"].map(
                  (technology) => (
                    <MarketingPill key={technology} className="bg-background">
                      {tSite(technology)}
                    </MarketingPill>
                  ),
                )}
              </MarketingPillList>
            }
          />
        </div>

        <MarketingSectionShell
          id="templates"
          aria-labelledby="templates-title"
          width="full"
          className={`scroll-mt-24 ${chapterStyles.diagonalChapter} ${chapterStyles.diagonalWarm} ${chapterStyles.diagonalPanel}`}
        >
          <MarketingSectionHeader
            align="left"
            titleId="templates-title"
            title={tSite("Explore the design. Inspect the details.")}
            description={tSite(
              "A focused landing page for AI, analytics and SaaS products.",
            )}
            action={
              <span className="text-xs text-muted-foreground">
                {tSite("1 template available")}
              </span>
            }
          />
          <article
            aria-labelledby="na-ai-template-title"
            className={cn(
              "overflow-hidden border border-border-subtle bg-background",
              styles.templateCard,
            )}
          >
            <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <div
                className={cn(
                  "min-w-0 border-b border-border-subtle lg:border-b-0 lg:border-r",
                  styles.previewStage,
                )}
              >
                <TemplateColorPreview
                  previews={previews.map((preview) => ({
                    mode: preview.mode,
                    label: preview.label,
                    content: (
                      <figure className="w-full min-w-0">
                        <Link
                          href={template.href}
                          aria-label={tSite(
                            "Explore NA-AI Landing from its {value0} preview",
                            { value0: preview.mode },
                          )}
                          className={cn(
                            "block overflow-hidden rounded-[5px] border border-border-subtle bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                            styles.previewLink,
                          )}
                        >
                          <Image
                            src={preview.src}
                            alt={tSite(
                              "NA-AI Landing hero and illustrative analytics preview in {value0} mode",
                              { value0: preview.mode },
                            )}
                            width={2880}
                            height={2000}
                            sizes="(min-width: 1280px) 640px, (min-width: 1024px) 52vw, 90vw"
                            className={cn("h-auto w-full", styles.previewImage)}
                          />
                        </Link>
                        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] leading-5 text-muted-foreground">
                          <span className="font-medium text-foreground">
                            {tSite(preview.label)} {tSite(" appearance")}
                          </span>
                          <span>
                            {tSite("Template preview · Illustrative content")}
                          </span>
                        </figcaption>
                      </figure>
                    ),
                  }))}
                />
              </div>
              <div
                className={cn(
                  "flex flex-col p-5 sm:p-7 lg:p-8",
                  styles.offerCopy,
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="rounded-[5px] text-[11px]"
                  >
                    {tSite("Available now")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {tSite("Frontend template")}
                  </span>
                </div>
                <h3
                  id="na-ai-template-title"
                  className="mt-5 font-brand text-[22px] font-semibold leading-snug tracking-subheading sm:text-2xl"
                >
                  {tSite(template.name)}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {tSite(
                    "A complete marketing page with product visuals, flexible sections and a consistent design system. Ready for your own content.",
                  )}
                </p>
                <ul
                  aria-label={tSite("NA-AI Landing includes")}
                  className="mt-6 space-y-3"
                >
                  {highlights.map((highlight) => (
                    <MarketingCheckItem
                      key={highlight}
                      className={styles.checkItem}
                    >
                      {tSite(highlight)}
                    </MarketingCheckItem>
                  ))}
                </ul>
                <div className="mt-7 border-t border-border-subtle pt-5">
                  <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-3xl font-semibold tracking-[-0.04em]">
                      {tSite(template.product.priceLabel)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {tSite("One-time payment")}
                    </span>
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {tSite("Full source ZIP and setup documentation.")}
                  </p>
                </div>
                <div className="mt-5 grid items-start gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <Button
                    asChild
                    variant="outline"
                    className="h-auto rounded-[5px] shadow-none"
                  >
                    <Link href={template.href}>
                      {tSite("View template details")}
                    </Link>
                  </Button>
                  <BuyProductButton
                    productSlug={template.product.slug}
                    label={tSite("Buy NA-AI Landing")}
                    loadingLabel={tSite("Opening checkout…")}
                    className="shadow-none hover:shadow-none"
                  />
                </div>
                <Link
                  href="/license"
                  className={cn(
                    "mt-2 self-start text-muted-foreground",
                    styles.textLink,
                  )}
                >
                  {tSite("Review the license")}
                  {tSite(" ")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="flex items-start gap-3 border-t border-border-subtle px-5 py-4 sm:px-7">
              <LayoutTemplate
                className="mt-1 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-xs leading-6 text-muted-foreground">
                <span className="font-medium text-foreground">
                  {tSite("The marketing layer.")}
                </span>
                {tSite(" ")}
                {tSite(
                  "This template includes frontend sections. Authentication, database, payment processing and form delivery require your own integrations.",
                )}
              </p>
            </div>
          </article>
        </MarketingSectionShell>

        <MarketingSectionShell
          aria-labelledby="template-workflow-title"
          width="full"
          className="border-t border-border-subtle"
        >
          <MarketingSectionHeader
            align="left"
            titleId="template-workflow-title"
            title={tSite("From template to your own launch.")}
            description={tSite(
              "The design is a starting point. Your product, content and services make it yours.",
            )}
          />
          <ol
            className={styles.workflowGrid}
            aria-label={tSite("Template launch steps")}
          >
            {packageSteps.map((step) => (
              <li key={step.number} className={styles.workflowStep}>
                <div className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-7 sm:pt-7">
                  <span className={styles.stepNumber} aria-hidden="true">
                    {tSite(step.number)}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {tSite(step.phase)}
                  </span>
                </div>
                <WorkflowPreview step={step} />
                <MarketingFeatureCard
                  title={tSite(step.title)}
                  description={tSite(step.description)}
                  className="flex-1 rounded-none border-0 bg-transparent px-6 pb-7 pt-0 shadow-none sm:px-7"
                />
              </li>
            ))}
          </ol>
        </MarketingSectionShell>

        <MarketingSectionShell
          aria-labelledby="template-next-steps-title"
          width="full"
          className="border-t border-border-subtle"
        >
          <div
            className={cn(
              "overflow-hidden rounded-[5px] border border-border-subtle",
              styles.nextSteps,
            )}
          >
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="mb-4 text-xs font-medium text-muted-foreground">
                {tSite("Keep building with PyColors")}
              </p>
              <MarketingSectionHeader
                align="left"
                titleId="template-next-steps-title"
                title={tSite("Build beyond the landing page.")}
                className="mb-0"
                description={tSite(
                  "Use a template to launch your marketing site. For the application itself, choose a composition or a starter with integrations.",
                )}
              />
            </div>
            <div className="grid border-t border-border-subtle md:grid-cols-2">
              <MarketingResourceCard
                href="/blocks"
                title={tSite("Add a focused UI block")}
                description={tSite(
                  "Browse free Blocks with public source and UI Pro compositions for an existing React app.",
                )}
                meta={
                  <div className="space-y-6">
                    <ProductPathPreview kind="blocks" />
                    <span className="block text-xs font-medium text-muted-foreground">
                      {tSite("Blocks · Free and Pro")}
                    </span>
                  </div>
                }
                className={cn(
                  "rounded-none border-0 border-b border-border-subtle bg-background shadow-none hover:shadow-none md:border-b-0 md:border-r",
                  styles.pathCard,
                )}
              />
              <MarketingResourceCard
                href="/starters"
                title={tSite("Choose your SaaS starter")}
                description={tSite(
                  "Compare Free's mock UI with Pro's auth, billing and database foundations.",
                )}
                meta={
                  <div className="space-y-6">
                    <ProductPathPreview kind="starters" />
                    <span className="block text-xs font-medium text-muted-foreground">
                      {tSite("SaaS Starters · Build your application")}
                    </span>
                  </div>
                }
                className={cn(
                  "rounded-none border-0 bg-background shadow-none hover:shadow-none",
                  styles.pathCard,
                )}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-border-subtle px-6 py-3 sm:px-8 lg:px-10">
              <span className="text-xs leading-6 text-muted-foreground">
                {tSite("Choose by what you need to build next.")}
              </span>
              <Link href="/pricing" className={styles.textLink}>
                {tSite("Compare all products & pricing")}
                {tSite(" ")}
                <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </MarketingSectionShell>

        <MarketingFaqSection aria-labelledby="templates-faq-title" width="full">
          <MarketingFaq
            titleId="templates-faq-title"
            title={tSite("Before you choose.")}
            description={tSite(
              "Scope, delivery and usage, with the details close at hand.",
            )}
            items={templateFaqs}
          />
        </MarketingFaqSection>
      </Container>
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
