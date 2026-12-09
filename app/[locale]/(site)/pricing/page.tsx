import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import styles from "@/components/pricing/pricing-page.module.css";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { SiteText } from "@/components/site-text";
import { STARTER_PRO_MOBILE_PREVIEW } from "@/lib/products/starter-pro-mobile-preview";
import { useCopy } from "@/lib/i18n/use-copy";
import { localizedAlternates } from "@/lib/i18n/routes";
import { Link } from "@/lib/i18n/navigation";
import {
  DIGITAL_REFUND_SUMMARY,
  PURCHASE_SUPPORT_SUMMARY,
} from "@/lib/products/commercial-policy";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  AppWindow,
  Check,
  MonitorSmartphone,
  PackageCheck,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Badge, cn } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import {
  PRODUCT_DISPLAY,
  STARTER_FREE_PRICE_LABEL,
} from "@/lib/products/public-catalog";
import { Container } from "@/components/container";
import { JsonLd, generateProductOfferJsonLd } from "@/components/seo/json-ld";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { ProductPreviewWindow } from "@/components/marketing/product-preview-window";
import { ProductOfferCapture } from "@/components/marketing/product-offer-capture";
import { ProductPreviewMedia } from "@/components/marketing/product-preview-media";
import { PRODUCT_PREVIEW_MEDIA } from "@/lib/products/product-preview-media";
import { PricingComparisonTable } from "@/components/pricing/pricing-comparison-table";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import { StarterSourceComparison } from "@/components/starters/starter-source-comparison";
import { StarterProImplementation } from "@/components/starters/starter-pro-readiness";
import { ProjectsCheckout } from "@/components/ui-pro/projects-checkout";
import { ProjectsCodeDialog } from "@/components/ui-pro/projects-code-dialog";
import { projectsPackHref } from "@/lib/products/projects-catalog";
import { PROJECTS_SLUG } from "@/lib/products/projects-slug";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "@/components/marketing/commerce-framed.module.css";

const metadata: Metadata = {
  title: "Next.js SaaS Pricing",
  description:
    "Compare templates, Starter Pro licences and the PyColors UI Pro Projects source pack.",
  alternates: {
    canonical: "/pricing",
    languages: localizedAlternates("pricing", "en").languages,
  },

  openGraph: {
    locale: "en_US",
    alternateLocale: "fr_FR",
    title: "Next.js SaaS Pricing",
    url: "/pricing",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: "Next.js SaaS Pricing",
    images: ["/seo/twitter-main.png"],
  },
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const INTERNAL = {
  buildVsBuy: "/compare/build-vs-buy",
  templateNaAi: "/templates/na-ai-landing",
  starterFree: "/starters/free",
  starterPro: "/starters/pro",
  docsStarterPro: "/docs/starter-pro",
  license: "/license",
  terms: "/terms",
} as const;

const PRICING = {
  naAiLanding: PRODUCT_DISPLAY["na-ai-landing"].priceLabel,
  starterFree: STARTER_FREE_PRICE_LABEL,
  starterPro: PRODUCT_DISPLAY["starter-pro"].priceLabel,
} as const;

const pricingJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    generateProductOfferJsonLd({
      product: PRODUCT_DISPLAY["starter-pro"],
      canonicalPath: "/starters/pro",
      description:
        "Production-ready Next.js SaaS starter with authentication, Stripe billing, Prisma, PostgreSQL, protected routes, and launch-ready SaaS architecture.",
    }),
    generateProductOfferJsonLd({
      product: PRODUCT_DISPLAY["starter-pro-mobile"],
      canonicalPath: "/starters/mobile",
      description: STARTER_PRO_MOBILE_PREVIEW.description,
    }),
    generateProductOfferJsonLd({
      product: PRODUCT_DISPLAY["starter-pro-fullstack"],
      canonicalPath: "/starters/fullstack",
      description: STARTER_PRO_MOBILE_PREVIEW.bundle.description,
    }),
    generateProductOfferJsonLd({
      product: PRODUCT_DISPLAY["na-ai-landing"],
      canonicalPath: "/templates/na-ai-landing",
      description:
        "Premium AI and SaaS landing page template built for modern Next.js product launches.",
    }),
  ],
};

// Existing public Starter Pro captures; provenance and scope are recorded in the PR.
const starterProScreenshots = [
  {
    src: "/images/starters/pro/auth-indigo-2x.png",
    width: 2880,
    height: 2000,
    title: "Sign-in screen",
    guide: "/docs/starter-pro/auth",
    guideLabel: "Explore auth flows",
    alt: "Starter Pro sign-in screen with email, password, Google and GitHub options",
    caption:
      "Start with an account entry screen: email and password fields, provider buttons, and a password recovery link.",
  },
  {
    src: "/images/starters/pro/project-work-coral-2x.png",
    width: 2880,
    height: 2000,
    title: "Project work",
    guide: "/docs/starter-pro/what-is-included",
    guideLabel: "Explore the included workflows",
    alt: "Starter Pro project with assigned tasks, due dates and a discussion",
    caption:
      "Adapt a persisted workspace workflow with assigned tasks, due dates, comments and archiving.",
  },
] as const;

const offers = [
  {
    id: "na-ai-landing",
    accent: "template",
    name: "NA-AI Landing",
    category: "Launch a landing page",
    description:
      "A focused AI/SaaS marketing template to present your product and validate your offer.",
    price: PRICING.naAiLanding,
    payment: "One-time payment",
    features: [
      "Full landing page source code",
      "Next.js, React and Tailwind CSS",
      "Responsive marketing sections",
      "SEO-ready frontend page",
      "Commercial usage rights",
    ],
    scope: "Frontend template. No auth, billing or database integration.",
    href: INTERNAL.templateNaAi,
    link: "Explore NA-AI Landing",
  },
  {
    id: "starter-free",
    accent: "free",
    name: "Starter Free",
    category: "Validate your app idea",
    description:
      "A runnable SaaS frontend to explore dashboards, settings and product workflows.",
    price: PRICING.starterFree,
    payment: "Public repository",
    features: [
      "Full SaaS frontend source code",
      "Next.js, React and Tailwind CSS",
      "Dashboard and settings screens",
      "Mocked auth and billing flows",
      "Responsive app layouts",
    ],
    scope: "Demo data and mocked flows. Add your own backend integrations.",
    href: INTERNAL.starterFree,
    link: "Explore Starter Free",
  },
  {
    id: "starter-pro",
    name: "Starter Pro",
    category: "Build your SaaS business",
    description:
      "Connected accounts, workspaces, billing and project workflows, with automated checks and buyer guides.",
    price: PRICING.starterPro,
    payment: "One-time payment · Complete source licence",
    features: [
      "Full Starter Pro source code",
      "Better Auth, revocable sessions and profile editing",
      "Stripe billing and tested webhook reconciliation",
      "Workspaces, project tasks and discussions",
      "FR/EN, Customize and browser regressions",
      "Validated ZIP, diagnostics and restore drill",
    ],
    scope:
      "Personal billing; configurable quotas are uncapped by default. Configure providers and operations for your deployment.",
    href: INTERNAL.starterPro,
    link: "Explore Starter Pro",
  },
] as const;

const sourceOffers = [
  {
    id: "starter-pro",
    accent: "web",
    name: "Starter Pro Web",
    icon: AppWindow,
    stack: "Next.js · Web",
    description: "A connected foundation for your Web application.",
    features: [
      "Web application interface",
      "Better Auth, revocable sessions and profile editing",
      "Stripe billing and tested webhook reconciliation",
      "Configuration, schema and setup guides",
    ],
    action: "Explore Starter Pro",
  },
  {
    id: "starter-pro-mobile",
    accent: "mobile",
    name: "Starter Pro Mobile",
    icon: Smartphone,
    stack: STARTER_PRO_MOBILE_PREVIEW.stack,
    description: "Native iOS and Android, with a compatible backend.",
    features: [
      "Native iOS and Android source",
      "React Native · Expo",
      "Compatible backend source",
      "Configuration, schema and setup guides",
    ],
    action: STARTER_PRO_MOBILE_PREVIEW.action,
  },
  {
    id: "starter-pro-fullstack",
    accent: "fullstack",
    name: "Starter Pro Fullstack",
    icon: MonitorSmartphone,
    stack: STARTER_PRO_MOBILE_PREVIEW.bundle.stack,
    description: "Web and Mobile, built around the same accounts and data.",
    features: [
      "Web application interface",
      "Native iOS and Android source",
      "Same accounts and data",
      "Configuration, schema and setup guides",
    ],
    action: STARTER_PRO_MOBILE_PREVIEW.bundle.action,
  },
] as const;

const faqs = [
  {
    question: "Should I buy NA-AI Landing or Starter Pro?",
    answer:
      "Choose NA-AI Landing when you need a polished frontend marketing page. Choose Starter Pro when you need real authentication, Stripe billing, protected routes, database foundations, and SaaS app wiring.",
  },
  {
    question: "Is NA-AI Landing a full SaaS app?",
    answer:
      "No. NA-AI Landing is a frontend marketing template. It focuses on the public landing page, not authentication, billing, database, or backend logic.",
  },
  {
    question: "Is Starter Pro production-ready?",
    answer:
      "Yes. Starter Pro is designed as a real SaaS foundation with authentication, secure Stripe checkout, protected app architecture, database foundations, purchase recovery, and commercial product surfaces already wired.",
  },
  {
    question: "Why should I buy Starter Pro instead of building it myself?",
    answer: (
      <>
        <SiteText
          text={
            "Because auth, billing, protected routes, account flows, webhook synchronization, and delivery/recovery flows are repeated work that can delay launch. Starter Pro helps you skip that foundation work and focus on your product. For the longer version, read the"
          }
        />
        {<SiteText text={" "} />}
        <Link
          href={INTERNAL.buildVsBuy}
          className="font-medium text-foreground underline underline-offset-4"
        >
          <SiteText text={"build vs buy comparison"} />
        </Link>
        .
      </>
    ),
  },
  {
    question: "Can I use PyColors products for commercial projects?",
    answer:
      "Yes. NA-AI Landing and Starter Pro permit unlimited end products under their respective licenses. Starter Pro covers one licensed individual or legal entity; a client needs their own license to access the Starter Pro source. Open-source packages follow their repository licenses.",
  },
  {
    question: "How do I receive access after purchase?",
    answer:
      "After payment is confirmed and the order is processed, PyColors sends an access link to the checkout email. The confirmation page guides you through the next steps; payment confirmation and inbox delivery are separate steps.",
  },
  {
    question: "What if I do not receive the access email?",
    answer:
      "Use the purchase recovery page with the same email address used at checkout. PyColors can resend the access link for eligible orders.",
  },
  {
    question: "Do I get future Starter Pro updates?",
    answer:
      "Your purchase includes the delivered version and future releases of the included products, subject to continued product availability. Release notes and setup guides explain the changes; you apply updates to your own application.",
  },
  {
    question: "What support is included with Starter Pro?",
    answer: PURCHASE_SUPPORT_SUMMARY,
  },
  {
    question: "What if Starter Pro setup fails locally?",
    answer:
      "Start with Getting Started and the environment variable docs. Check Node.js version, dependencies, database connection, and Stripe test keys first. Email support can help with eligible setup issues.",
  },
  {
    question: "What is the refund policy?",
    answer: DIGITAL_REFUND_SUMMARY,
  },
  {
    question: "Does the Starter Pro licence include implementation?",
    answer: `The ${PRICING.starterPro} one-time purchase covers the complete source licence. Assisted setup and business adaptations are separate engagements, quoted with written deliverables and acceptance criteria.`,
  },
] as const;

export default function PricingPage() {
  const tSite = useCopy();

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "w-full min-w-0 focus:outline-none",
        frame.page,
        frame.medium,
        styles.page,
        framed.page,
      )}
      data-pricing-page
    >
      <JsonLd id="pricing-products-jsonld" data={pricingJsonLd} />
      <Container>
        <div className={cn(frame.frame, framed.stack)}>
          <header data-marketing-hero="cool" className={frame.hero}>
            <div className={framed.breadcrumb}>
              <MarketingBreadcrumb route="/pricing" />
            </div>
            <p className={frame.eyebrow}>{tSite("Pricing")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("Choose your Starter Pro licence")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Choose Web, native Mobile, or both. Get the source code, keep control of your application, and build on a connected foundation.",
              )}
            </p>
            <nav
              aria-label={tSite("Pricing sections")}
              className={framed.sectionNav}
            >
              {[
                ["#pricing-offers", "Starter Pro"],
                ["#source-licences", "Compare source licences"],
                ["#other-products", "Other starting points"],
                ["#ui-pro-projects", "UI Pro Projects"],
                ["#pricing-comparison", "Compare features"],
                ["#pricing-preview", "Product preview"],
                ["#implementation", "Services"],
                ["#pricing-faq", "FAQ"],
              ].map(([href, label]) => (
                <a key={href} href={href}>
                  {tSite(label)}
                </a>
              ))}
            </nav>
          </header>

          <section
            data-graphite-panel="surface"
            data-mono-band
            id="pricing-offers"
            tabIndex={-1}
            aria-label={tSite("Choose a PyColors product")}
            className={cn(
              styles.sourceOffers,
              framed.chapter,
              framed.wideSection,
              framed.crossed,
            )}
          >
            <div className={styles.purchaseDetails}>
              <span>
                <PackageCheck aria-hidden="true" />
                {tSite("Complete source licence")}
              </span>
              <span>
                <Check aria-hidden="true" />
                {tSite("One-time payment · VAT included")}
              </span>
              <span>
                <ShieldCheck aria-hidden="true" />
                {tSite("Secure Stripe checkout")}
              </span>
            </div>
            <div className={styles.sourceGrid}>
              {sourceOffers.map((offer) => {
                const product = PRODUCT_DISPLAY[offer.id];
                const PlatformIcon = offer.icon;
                return (
                  <article
                    key={offer.id}
                    data-offer={offer.id}
                    data-mono-accent={offer.accent}
                    data-marketing-motion="off"
                    aria-labelledby={`source-${offer.id}-heading`}
                    className={styles.sourceCard}
                  >
                    <header className={styles.sourceSummary}>
                      <PlatformIcon
                        className={styles.platformIcon}
                        aria-hidden="true"
                      />
                      <p className={styles.sourceStack}>{tSite(offer.stack)}</p>
                      <h2 id={`source-${offer.id}-heading`}>
                        {tSite(offer.name)}
                      </h2>
                    </header>
                    <div className={styles.sourcePrice}>
                      <p className={styles.sourceAmount}>
                        {product.priceLabel}
                      </p>
                      <span>{tSite("One-time payment · VAT included")}</span>
                      <p className={styles.sourceDescription}>
                        {tSite(offer.description)}
                      </p>
                    </div>
                    <ul className={styles.sourceFeatures}>
                      {offer.features.map((feature) => (
                        <MarketingCheckItem key={feature}>
                          {tSite(feature)}
                        </MarketingCheckItem>
                      ))}
                    </ul>
                    <div className={styles.sourceAction}>
                      {offer.id === "starter-pro" ? (
                        <BuyStarterProButton
                          label={tSite("Buy Starter Pro — {value0}", {
                            value0: product.priceLabel,
                          })}
                        />
                      ) : (
                        <BuyProductButton
                          productSlug={offer.id}
                          locale={tSite.locale}
                          label={tSite("Buy {value0} — {value1}", {
                            value0: tSite(product.name),
                            value1: product.priceLabel,
                          })}
                        />
                      )}
                      <Link
                        href={product.href}
                        data-mono-product-link
                        className={cn(styles.sourceLink, focusRing)}
                      >
                        {tSite(offer.action)}
                      </Link>
                    </div>
                    <div className={styles.sourceArtwork}>
                      <label className={styles.previewToggle}>
                        <input
                          type="checkbox"
                          aria-controls={`source-preview-${offer.id}`}
                        />
                        {tSite("Show product preview")}
                      </label>
                      <div
                        className={styles.sourcePreview}
                        id={`source-preview-${offer.id}`}
                      >
                        <ProductOfferCapture
                          product={offer.id}
                          sizes="(min-width: 1024px) 400px, (min-width: 768px) 45vw, 90vw"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className={styles.sourceNote}>
              {tSite(
                "Source code for your own deployment. Hosting and third-party services are configured and paid by you.",
              )}
            </p>
          </section>

          <div
            className={cn(
              styles.sourceComparison,
              framed.chapter,
              framed.wideSection,
            )}
          >
            <StarterSourceComparison />
          </div>

          <section
            data-mono-band
            id="other-products"
            tabIndex={-1}
            aria-labelledby="other-products-heading"
            className={cn(
              styles.otherProducts,
              framed.chapter,
              framed.wideSection,
              framed.crossed,
            )}
          >
            <header className={styles.otherHeading}>
              <p>{tSite("Other starting points")}</p>
              <h2 id="other-products-heading">
                {tSite("Other ways to start")}
              </h2>
              <span>
                {tSite(
                  "Choose a marketing template, a free frontend or a workflow for an existing app. Prices for Starter Pro include VAT.",
                )}
              </span>
            </header>
            <div className={styles.otherGrid}>
              {offers
                .filter((offer) => offer.id !== "starter-pro")
                .map((offer) => (
                  <article
                    key={offer.id}
                    aria-labelledby={`${offer.id}-heading`}
                    data-offer={offer.id}
                    data-mono-accent={offer.accent}
                    data-marketing-motion="off"
                    className={styles.offer}
                  >
                    <div className={styles.offerArtwork}>
                      <ProductOfferCapture
                        product={offer.id}
                        sizes="(min-width: 1024px) 400px, 90vw"
                      />
                    </div>
                    <header className={styles.offerSummary}>
                      <p className={styles.offerEyebrow}>
                        {tSite(offer.category)}
                      </p>
                      <h3
                        id={`${offer.id}-heading`}
                        className={styles.offerTitle}
                      >
                        {tSite(offer.name)}
                      </h3>
                      <p className={styles.offerDescription}>
                        {tSite(offer.description)}
                      </p>
                    </header>
                    <div className={styles.offerPrice}>
                      <p className={styles.priceValue}>{tSite(offer.price)}</p>
                      <p>{tSite(offer.payment)}</p>
                    </div>
                    <div className={styles.offerAction}>
                      {offer.id === "na-ai-landing" ? (
                        <BuyProductButton
                          productSlug="na-ai-landing"
                          label={tSite("Buy NA-AI Landing — {value0}", {
                            value0: PRICING.naAiLanding,
                          })}
                          variant="outline"
                          fullWidth={false}
                        />
                      ) : (
                        <Button
                          size="lg"
                          asChild
                          variant="outline"
                          className="rounded-full"
                        >
                          <Link href={INTERNAL.starterFree}>
                            {tSite("Open Starter Free")}
                          </Link>
                        </Button>
                      )}
                    </div>
                    <p className={styles.offerScope}>{tSite(offer.scope)}</p>
                    <Link
                      href={offer.href}
                      data-mono-product-link
                      className={cn(styles.offerLink, focusRing)}
                    >
                      {tSite(offer.link)}
                    </Link>
                  </article>
                ))}
            </div>
            <aside
              id="ui-pro-projects"
              data-offer={PROJECTS_SLUG}
              data-mono-accent="projects"
              aria-labelledby="projects-pricing-heading"
              tabIndex={-1}
              className={cn(
                styles.projectsOffer,
                "mt-6 grid scroll-mt-24 gap-6 rounded-[var(--marketing-card-radius)] border border-border-subtle bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10",
              )}
            >
              <div>
                <Badge variant="outline">{tSite("Source licence")}</Badge>
                <h3
                  id="projects-pricing-heading"
                  className="mt-3 scroll-mt-24 text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  {tSite("PyColors UI Pro · Projects")}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  {tSite(
                    "Add a project directory, Kanban board and activity feed to your React app. The separate Projects licence covers the TypeScript source, demo and integration guide.",
                  )}
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                  <MarketingCheckItem>
                    One developer, multiple projects
                  </MarketingCheckItem>
                  <MarketingCheckItem>
                    12 months of eligible updates
                  </MarketingCheckItem>
                  <MarketingCheckItem>
                    Keep access to covered versions
                  </MarketingCheckItem>
                </ul>
              </div>
              <div className="flex flex-col justify-center border-t border-border-subtle pt-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
                <p className="text-2xl font-semibold tracking-tight">
                  {tSite("€99 excluding tax")}
                </p>
                <p className="mt-1 mb-4 text-sm text-muted-foreground">
                  {tSite("One-time payment")}
                </p>
                <ProjectsCheckout />
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    href={`${projectsPackHref}#projects-licence`}
                    data-mono-product-link
                    data-catalog-action="product"
                    data-catalog-product="projects"
                    className={cn(styles.sourceLink, focusRing)}
                  >
                    {tSite("View the Projects pack")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <ProjectsCodeDialog dismissLabel={tSite("Back to pricing")} />
                </div>
              </div>
            </aside>
          </section>

          <MarketingSectionShell
            id="pricing-comparison"
            tabIndex={-1}
            width="full"
            className={cn(
              styles.comparisonSection,
              framed.chapter,
              framed.wideSection,
            )}
            aria-labelledby="pricing-comparison-heading"
          >
            <MarketingSectionHeader
              titleId="pricing-comparison-heading"
              className={styles.chapterHeading}
              eyebrow={tSite("Side by side")}
              title={tSite("Compare the template and Web starting points")}
              description={tSite(
                "Compare the landing template, frontend demonstration and Web foundation. The source-licence comparison above distinguishes Web, Mobile and Fullstack.",
              )}
            />
            <PricingComparisonTable />
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link
                href={INTERNAL.buildVsBuy}
                className={cn(
                  "inline-flex min-h-11 items-center underline underline-offset-4",
                  focusRing,
                )}
              >
                {tSite("Compare building vs buying")}
              </Link>
              <Link
                href={INTERNAL.docsStarterPro}
                className={cn(
                  "inline-flex min-h-11 items-center underline underline-offset-4",
                  focusRing,
                )}
              >
                {tSite("Read Starter Pro docs")}
              </Link>
            </div>
          </MarketingSectionShell>

          <MarketingSectionShell
            data-mono-band
            id="pricing-preview"
            tabIndex={-1}
            width="full"
            className={cn(
              styles.previewSection,
              framed.chapter,
              framed.wideSection,
              framed.crossed,
            )}
            aria-labelledby="pricing-product-preview-heading"
          >
            <MarketingSectionHeader
              titleId="pricing-product-preview-heading"
              className={styles.chapterHeading}
              eyebrow={tSite("Inside Starter Pro")}
              title={tSite("See the screens you can build on")}
              description={tSite(
                "Existing Starter Pro interface captures, shown in the light theme. These previews show included screens, not proof of a live deployment, a completed payment, or a verified integration.",
              )}
              action={
                <Button asChild variant="outline" className="rounded-md">
                  <Link href="/demo">{tSite("Explore the demos")}</Link>
                </Button>
              }
            />
            <div
              className={cn("grid gap-6 md:grid-cols-2", styles.screenshotGrid)}
            >
              {starterProScreenshots.map((screenshot) => (
                <figure
                  key={screenshot.src}
                  className={cn("min-w-0 space-y-4", styles.screenshotCard)}
                >
                  <a
                    href={screenshot.src}
                    aria-label={tSite("View {value0} screenshot at full size", {
                      value0: tSite(screenshot.title).toLocaleLowerCase(
                        tSite.locale,
                      ),
                    })}
                    className={cn("block", focusRing)}
                  >
                    <ProductPreviewWindow label={tSite(screenshot.title)}>
                      <Image
                        src={screenshot.src}
                        alt={tSite(screenshot.alt)}
                        quality={100}
                        width={screenshot.width}
                        height={screenshot.height}
                        sizes="(min-width: 1440px) 680px, (min-width: 768px) calc(50vw - 32px), calc(100vw - 32px)"
                        className="h-auto w-full"
                      />
                    </ProductPreviewWindow>
                  </a>
                  <figcaption className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">
                      {tSite(screenshot.title)}
                    </h3>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {tSite(screenshot.caption)}
                    </p>
                    <div className={styles.screenActions}>
                      <Link
                        href={screenshot.guide}
                        className={styles.screenGuide}
                      >
                        {tSite(screenshot.guideLabel)}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                      <Link href="/demo" className={styles.screenDemo}>
                        {tSite("Explore the demos")}
                      </Link>
                    </div>
                    <a
                      href={screenshot.src}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-md text-sm font-medium text-foreground underline underline-offset-4",
                        focusRing,
                      )}
                    >
                      {tSite("View ")}
                      {tSite(screenshot.title).toLocaleLowerCase(
                        tSite.locale,
                      )}{" "}
                      {tSite(" at full size")}
                    </a>
                  </figcaption>
                </figure>
              ))}
              <article
                aria-labelledby="pricing-future-mobile-title"
                className={styles.futureMobile}
              >
                <div className={styles.futureMobileArt}>
                  <ProductOfferCapture
                    product="starter-pro-mobile"
                    sizes="180px"
                  />
                </div>
                <div className={styles.futureMobileContent}>
                  <Badge variant="outline">
                    {tSite(STARTER_PRO_MOBILE_PREVIEW.status)}
                  </Badge>
                  <h3 id="pricing-future-mobile-title">
                    {tSite(STARTER_PRO_MOBILE_PREVIEW.name)}
                  </h3>
                  <p className={styles.mobileStack}>
                    {tSite(STARTER_PRO_MOBILE_PREVIEW.stack)}
                  </p>
                  <p>{tSite(STARTER_PRO_MOBILE_PREVIEW.description)}</p>
                  <Link
                    href={STARTER_PRO_MOBILE_PREVIEW.href}
                    className={styles.screenGuide}
                  >
                    {tSite(STARTER_PRO_MOBILE_PREVIEW.action)}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
            <div
              role="group"
              aria-labelledby="pricing-all-products-preview-heading"
              className={styles.productProof}
            >
              <h3 id="pricing-all-products-preview-heading">
                {tSite("Product preview")}
              </h3>
              <div className={styles.productProofGrid}>
                {offers.map((offer) => (
                  <figure
                    key={offer.id}
                    aria-labelledby={`pricing-proof-${offer.id}`}
                    className={styles.productProofCard}
                  >
                    <p id={`pricing-proof-${offer.id}`}>{tSite(offer.name)}</p>
                    <ProductPreviewWindow label={tSite(offer.name)}>
                      <ProductPreviewMedia
                        product={offer.id}
                        sizes="(min-width: 1280px) 355px, (min-width: 1024px) 31vw, (min-width: 768px) 48vw, 90vw"
                      />
                    </ProductPreviewWindow>
                    <figcaption className="mt-2 text-xs leading-5 text-muted-foreground">
                      {tSite(PRODUCT_PREVIEW_MEDIA[offer.id].caption)}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </MarketingSectionShell>

          <StarterProImplementation />

          <MarketingFaqSection
            data-mono-band
            id="pricing-faq"
            tabIndex={-1}
            width="full"
            className={cn(framed.faqSection, framed.crossed)}
            aria-labelledby="pricing-faq-heading"
          >
            <MarketingFaq
              titleId="pricing-faq-heading"
              className={framed.faq}
              eyebrow={tSite("Before you choose")}
              title={tSite("Your questions, answered.")}
              description={tSite(
                "Product fit, purchase access, updates and support.",
              )}
              items={faqs}
            />
          </MarketingFaqSection>

          <div className={frame.finalCta}>
            <section
              aria-labelledby="pricing-help-heading"
              className={frame.finalPrimary}
            >
              <h2
                id="pricing-help-heading"
                className={cn(frame.sectionTitleLeft, framed.finalTitle)}
              >
                {tSite("Still deciding where to start?")}
              </h2>
              <p className={framed.finalText}>
                {tSite(
                  "Explore the free frontend or try the demo before choosing your foundation.",
                )}
              </p>
              <div className={frame.heroActions}>
                <MarketingLinkButton variant="outline">
                  <Link href={INTERNAL.starterFree}>
                    {tSite("Explore Starter Free")}
                  </Link>
                </MarketingLinkButton>
              </div>
            </section>
            <div className={frame.finalSecondary}>
              <p className={framed.legal}>
                {tSite("Legal scope and usage terms are governed by")}
                {tSite(" ")}
                <Link href={INTERNAL.license}>{tSite("the license")}</Link>
                {tSite(" ")}
                {tSite("and")}
                {tSite(" ")}
                <Link href={INTERNAL.terms}>{tSite("terms")}</Link>.
              </p>
            </div>
          </div>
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
  return localizePageMetadata(metadata, "/pricing", locale);
}
