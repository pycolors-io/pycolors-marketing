import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { CatalogPreviewPicker } from "@/components/marketing/catalog-preview-picker";
import { TemplatePricingPreview } from "@/components/templates/template-pricing-preview";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FolderCode,
  Moon,
  Sun,
} from "lucide-react";

import { cn } from "@pycolors/ui";
import { KITEBASE } from "@/lib/products/kitebase";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { Container } from "@/components/container";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import {
  MarketingPill,
  MarketingPillList,
} from "@/components/marketing/pill-list";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "./templates-framed.module.css";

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
    src: "/templates/na-ai/landing-dark.webp",
  },
  {
    mode: "light",
    label: "Light",
    src: "/templates/na-ai/landing-light.webp",
  },
] as const;

const kitebase = {
  name: KITEBASE.name,
  previews: [
    {
      mode: "dark",
      label: "Dark",
      src: KITEBASE.captures.landing.dark,
    },
    {
      mode: "light",
      label: "Light",
      src: KITEBASE.captures.landing.light,
    },
  ],
  highlights: [
    "Landing, pricing and changelog pages",
    "Signature graphite style in light and dark mode",
    "Code samples, dashboard and pricing toggle built with PyColors UI",
    "Free source under the MIT license",
  ],
} as const;

const highlights = [
  "Landing, pricing, blog, changelog, about and legal pages",
  "AI conversation section, live charts and an aurora hero",
  "Working contact form with webhook or Resend delivery",
  "Share images, JSON-LD, sitemap and unit tests",
] as const;

const editableSections = [
  { section: "Hero", file: "hero.ts", anchor: "hero" },
  { section: "Features", file: "features.ts", anchor: "features" },
  { section: "Pricing", file: "pricing.ts", anchor: "pricing" },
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
      "Add a webhook or Resend key so the contact form delivers enquiries, review metadata and links, then deploy with your preferred hosting provider.",
  },
] as const;

const templateFaqs = [
  {
    question: "Is this a complete SaaS application?",
    answer:
      "NA-AI Landing is a complete marketing site with a working contact form. Its charts, pricing and product visuals are presentation examples. Authentication, databases, Stripe billing and a user dashboard are not included.",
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
      className={cn("focus:outline-none", frame.page, frame.medium)}
      data-mono-accent="template"
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <MarketingBreadcrumb route="/templates" />
            </div>
            <p className={frame.eyebrow}>{tSite("Templates")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("PyColors website templates")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Preview the light and dark designs, try the demo and adapt the Next.js source to your SaaS product.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton variant="outline">
                <a href="#templates">
                  {tSite("Explore the template")}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </MarketingLinkButton>
            </div>
          </header>

          <section
            id="templates"
            tabIndex={-1}
            aria-labelledby="template-count"
            className={cn(frame.band, framed.collection)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <p
              id="template-count"
              className={cn(frame.cellLabel, framed.count)}
            >
              {tSite("2 templates available · 1 free")}
            </p>
            <article
              aria-labelledby="na-ai-template-title"
              className={framed.console}
            >
              <div className={framed.productCopy}>
                <p className={frame.cellLabel}>
                  {tSite("Next.js landing page")}
                </p>
                <h2 id="na-ai-template-title">{tSite(template.name)}</h2>
                <p className={frame.cellText}>
                  {tSite(
                    "A focused landing page for AI, analytics and SaaS products.",
                  )}
                </p>
                <div className={framed.productActions}>
                  <MarketingLinkButton>
                    <Link href={template.href}>
                      {tSite("View template details")}{" "}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </MarketingLinkButton>
                  <MarketingLinkButton variant="outline">
                    <a
                      href={template.demoUrl}
                      data-mono-product-link
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {tSite("Open NA-AI live demo")}{" "}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                      <span className="sr-only">
                        {" "}
                        {tSite(" (opens in a new tab)")}
                      </span>
                    </a>
                  </MarketingLinkButton>
                </div>
              </div>
              <div className={framed.showroom}>
                <div className={framed.showroomBar}>
                  <CatalogPreviewPicker
                    name="template-preview"
                    label={tSite("Product preview")}
                    choices={previews.map(({ mode, label }) => ({
                      value: mode,
                      label: tSite(label),
                    }))}
                    defaultValue="light"
                  />
                </div>
                <div className={framed.previews}>
                  {previews.map((preview) => (
                    <figure
                      key={preview.mode}
                      id={`template-preview-${preview.mode}`}
                      data-preview-mode={preview.mode}
                      className={framed.preview}
                    >
                      <Image
                        src={preview.src}
                        alt={tSite("NA-AI Landing homepage in {value0} mode", {
                          value0: tSite(preview.mode),
                        })}
                        width={1440}
                        height={960}
                        sizes="auto, (min-width: 91.5rem) 580px, (min-width: 64rem) 41vw, (min-width: 40rem) 60vw, calc(100vw - 3.5rem)"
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
                  <div className={framed.pricingPreview}>
                    <TemplatePricingPreview demoUrl={template.demoUrl} />
                  </div>
                </div>
              </div>

              <div className={framed.purchaseRow}>
                <div className={framed.price}>
                  <strong>{tSite(template.product.priceLabel)}</strong>
                  <span>{tSite("One-time payment")}</span>
                </div>
                <p>{tSite("Full source ZIP and setup documentation.")}</p>
                <div className={framed.purchaseActions}>
                  <Link href="/license" className={frame.textLink}>
                    {tSite("Read the license")}
                  </Link>
                  <BuyProductButton
                    productSlug={template.product.slug}
                    label={tSite("Buy NA-AI Landing")}
                    loadingLabel={tSite("Opening checkout…")}
                    fullWidth={false}
                    size="sm"
                    variant="outline"
                    className={framed.buyButton}
                  />
                </div>
              </div>
              <details className={framed.scope}>
                <summary>
                  {tSite("Which integrations do I need to add?")}
                  <ChevronDown
                    className={cn("size-4 shrink-0", frame.faqIcon)}
                    aria-hidden="true"
                  />
                </summary>
                <p>
                  {tSite(
                    "This template includes the marketing pages and a contact form that sends through a webhook or Resend. Authentication, database and payment processing require your own integrations.",
                  )}
                </p>
              </details>
            </article>
            <article
              aria-labelledby="kitebase-template-title"
              className={framed.console}
            >
              <div className={framed.productCopy}>
                <p className={frame.cellLabel}>
                  {tSite("Free Next.js template · Developer tools")}
                </p>
                <h2 id="kitebase-template-title">{tSite(kitebase.name)}</h2>
                <p className={frame.cellText}>
                  {tSite(
                    "A landing page for developer tools and API platforms, with pricing and changelog pages.",
                  )}
                </p>
                <ul
                  aria-label={tSite("Kitebase includes")}
                  className={framed.checklist}
                >
                  {kitebase.highlights.map((highlight) => (
                    <MarketingCheckItem key={highlight}>
                      {tSite(highlight)}
                    </MarketingCheckItem>
                  ))}
                </ul>
                <div className={framed.productActions}>
                  <MarketingLinkButton>
                    <Link href={KITEBASE.href}>
                      {tSite("View template details")}{" "}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </MarketingLinkButton>
                  <MarketingLinkButton variant="outline">
                    <a
                      href={KITEBASE.demoUrl}
                      data-mono-product-link
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {tSite("Open Kitebase live demo")}{" "}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                      <span className="sr-only">
                        {" "}
                        {tSite(" (opens in a new tab)")}
                      </span>
                    </a>
                  </MarketingLinkButton>
                </div>
              </div>
              <div className={framed.showroom}>
                <div className={framed.showroomBar}>
                  <CatalogPreviewPicker
                    name="kitebase-preview"
                    label={tSite("Kitebase preview")}
                    choices={kitebase.previews.map(({ mode, label }) => ({
                      value: mode,
                      label: tSite(label),
                    }))}
                    defaultValue="light"
                  />
                </div>
                <div className={cn(framed.previews, framed.previewsSingle)}>
                  {kitebase.previews.map((preview) => (
                    <figure
                      key={preview.mode}
                      id={`kitebase-preview-${preview.mode}`}
                      data-preview-mode={preview.mode}
                      className={framed.preview}
                    >
                      <Image
                        src={preview.src}
                        alt={tSite("Kitebase homepage in {value0} mode", {
                          value0: tSite(preview.mode),
                        })}
                        width={1440}
                        height={960}
                        sizes="auto, (min-width: 91.5rem) 910px, (min-width: 64rem) 64vw, (min-width: 40rem) calc(100vw - 4.5rem), calc(100vw - 3.5rem)"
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
              <div className={framed.purchaseRow}>
                <div className={framed.price}>
                  <strong>{tSite("Free")}</strong>
                  <span>{tSite("MIT license")}</span>
                </div>
                <p>
                  {KITEBASE.sourcePublished
                    ? tSite("Free source on GitHub and setup documentation.")
                    : tSite(
                        "Live demo available now. The source repository opens with the public release.",
                      )}
                </p>
                <div className={framed.purchaseActions}>
                  <Link href={KITEBASE.docsHref} className={frame.textLink}>
                    {tSite("Read the documentation")}
                  </Link>
                  {KITEBASE.sourcePublished ? (
                    <a
                      href={KITEBASE.repositoryUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={frame.textLink}
                    >
                      {tSite("View on GitHub")}
                      <span className="sr-only">
                        {tSite(" (opens in a new tab)")}
                      </span>
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          </section>

          <section
            aria-labelledby="template-workflow-title"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={frame.split}>
              <div className={frame.splitIntro}>
                <h2 id="template-workflow-title">
                  {tSite("From template to launch")}
                </h2>
              </div>
              <ol
                className={cn(frame.pathList, framed.steps)}
                aria-label={tSite("Template launch steps")}
              >
                {packageSteps.map((step, index) => (
                  <li key={step.title}>
                    <span className={framed.stepIndex} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{tSite(step.title)}</h3>
                      <p className={frame.cellText}>
                        {tSite(step.description)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className={cn(frame.capabilityGrid, framed.details)}>
              <aside
                className={frame.capability}
                aria-labelledby="template-inclusions"
              >
                <h3 id="template-inclusions" className={framed.cellTitle}>
                  {tSite("What’s included")}
                </h3>
                <figure
                  className={framed.sourceMap}
                  aria-labelledby="template-source-map"
                >
                  <figcaption id="template-source-map">
                    {tSite("Where to edit each section")}
                  </figcaption>
                  <code className={framed.directory}>
                    <FolderCode size={16} aria-hidden="true" /> src/@data/
                  </code>
                  <ul>
                    {editableSections.map(({ section, file, anchor }) => (
                      <li key={file}>
                        <code>{file}</code>
                        <span
                          className={framed.fileConnector}
                          aria-hidden="true"
                        />
                        <a href={`${template.demoUrl}#${anchor}`}>
                          {tSite(section)}{" "}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </figure>
                <ul
                  aria-label={tSite("NA-AI Landing includes")}
                  className={framed.checklist}
                >
                  {highlights.map((highlight) => (
                    <MarketingCheckItem key={highlight}>
                      {tSite(highlight)}
                    </MarketingCheckItem>
                  ))}
                </ul>
                <MarketingPillList
                  className={framed.stack}
                  aria-label={tSite("Template foundations")}
                >
                  {["Next.js", "TypeScript", "Tailwind CSS", "PyColors UI"].map(
                    (item) => (
                      <MarketingPill key={item}>{tSite(item)}</MarketingPill>
                    ),
                  )}
                </MarketingPillList>
              </aside>
              <div className={frame.capability}>
                <h3 className={framed.cellTitle}>
                  {tSite("Build beyond the landing page.")}
                </h3>
                <p className={frame.cellText}>
                  {tSite(
                    "Use a template to launch your marketing site. For the application itself, choose a composition or a starter with integrations.",
                  )}
                </p>
                <ul className={framed.relatedLinks}>
                  {[
                    ["/blocks", "Blocks", "blocks"],
                    ["/starters", "Compare SaaS starters"],
                    ["/pricing", "Compare all products & pricing"],
                  ].map(([href, label, product]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className={framed.relatedLink}
                        data-catalog-action={product ? "product" : undefined}
                        data-catalog-product={product}
                      >
                        {tSite(label)}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="templates-faq-title"
            className={cn(frame.band, frame.faq)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <p className={frame.eyebrow}>{tSite("FAQ")}</p>
              <h2
                id="templates-faq-title"
                className={cn(frame.faqTitle, framed.faqTitle)}
              >
                {tSite("Before you choose.")}
              </h2>
            </div>
            <div className={frame.faqList}>
              {templateFaqs.map(({ question, answer, links }) => (
                <details key={question} className={frame.faqItem}>
                  <summary>
                    <span>{tSite(question)}</span>
                    <ChevronDown
                      className={cn("size-4 shrink-0", frame.faqIcon)}
                      aria-hidden="true"
                    />
                  </summary>
                  <p>{tSite(answer)}</p>
                  <ul className={framed.faqLinks}>
                    {links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className={frame.textLink}>
                          {tSite(link.label)}
                          <ArrowRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        </div>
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
