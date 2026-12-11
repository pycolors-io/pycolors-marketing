import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingHeroBand } from "@/components/marketing/hero-band";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CreditCard,
  LayoutDashboard,
  Play,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Container } from "@/components/container";
import { PageHero } from "@/components/marketing/page-hero";
import productLayout from "@/components/marketing/product-layout.module.css";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { SaasProductShowcase } from "@/components/marketing/saas-product-showcase";
import { ProductPreviewWindow } from "@/components/marketing/product-preview-window";
import { ProductPreviewMedia } from "@/components/marketing/product-preview-media";
import {
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
} from "@/lib/products/product-preview-media";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { STARTER_PRO_MOBILE_PREVIEW } from "@/lib/products/starter-pro-mobile-preview";
import { ProDemoLink } from "@/components/marketing/pro-demo-link";
import { SiteButton as Button } from "@/components/site-button";
import { proDemoUrl } from "@/lib/pro-demo-url";
import styles from "@/components/marketing/demo.module.css";
import resourceStyles from "@/components/marketing/resource-editorial.module.css";

const metadata: Metadata = {
  title: "SaaS starter demos",
  description:
    "Try the PyColors starters. Explore the Free interface or create a private Starter Pro workspace to test projects, collaboration and a simulated upgrade.",
  alternates: { canonical: "/demo" },
  openGraph: {
    title: "Try the PyColors starters",
    description:
      "Explore the interface and connected workspace journeys before choosing your SaaS foundation.",
    url: "/demo",
  },
};

const journeys = [
  {
    title: "Discover the dashboard",
    description:
      "Explore the charts, create a project and see your workspace activity update.",
    action: "Explore dashboard",
    destination: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Collaborate with a team",
    description:
      "Simulate an invitation, add a fictitious teammate and explore member roles.",
    action: "Explore team workflows",
    destination: "/admin",
    icon: Users,
  },
  {
    title: "Preview billing",
    description:
      "Review and confirm a plan preview. No card, charge or subscription is created.",
    action: "Preview billing",
    destination: "/billing",
    icon: CreditCard,
  },
] as const;

const demoChoices = [
  {
    id: "demo-pro",
    accent: "web",
    label: "Starter Pro",
    kind: "Interactive demo",
    capture: PRODUCT_PREVIEW_MEDIA["starter-pro"].light,
  },
  {
    id: "demo-mobile",
    accent: "mobile",
    label: "Starter Pro Mobile",
    kind: "iOS simulator",
    capture: MOBILE_WELCOME_CAPTURE,
  },
  {
    id: "demo-free",
    accent: "free",
    label: "Starter Free",
    kind: "Dashboard",
    capture: PRODUCT_PREVIEW_MEDIA["starter-free"].light,
  },
  {
    id: "demo-template",
    accent: "template",
    label: "NA-AI Landing",
    kind: "Landing page template",
    capture: PRODUCT_PREVIEW_MEDIA["na-ai-landing"].light,
  },
] as const;

export default function DemoPage() {
  const tSite = useCopy();

  const livePro = Boolean(proDemoUrl());
  return (
    <main
      data-page-width="wide"
      id="content"
      tabIndex={-1}
      className={`${styles.page} ${resourceStyles.page}`}
      data-resource-page="demo"
    >
      <MarketingHeroBand tone="warm" className={styles.heroBand}>
        <Container className={`marketing-page-intro ${styles.introContainer}`}>
          <MarketingBreadcrumb route="/demo" />
          <div className={`${styles.heroLayout} ${productLayout.brief}`}>
            <PageHero
              data-graphite-intro
              className={`${styles.heroPanel} ${resourceStyles.hero}`}
              variant="compact"
              align="center"
              contentClassName="mx-0 max-w-4xl"
              badges={[{ label: "Product demos", variant: "outline" }]}
              title={tSite("See it work. Make it yours.")}
              titleAccent={tSite("Make it yours")}
              titleTone="blue"
              description={tSite(
                "Open the demos, explore the workflows and find the right starting point for your product.",
              )}
              actions={
                <>
                  {livePro ? (
                    <ProDemoLink variant="default">
                      {tSite("Open Pro demo")}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </ProDemoLink>
                  ) : (
                    <Button asChild size="lg">
                      <Link href="/starters/pro#product-tour">
                        <Play className="size-3.5" aria-hidden="true" />
                        {tSite("Watch Pro tour")}
                      </Link>
                    </Button>
                  )}
                  <Button asChild size="lg" variant="outline">
                    <a href="#demo-mobile" className={styles.mobileShortcut}>
                      {tSite("Explore Starter Pro Mobile")}
                    </a>
                  </Button>
                </>
              }
              extra={
                livePro ? (
                  <dl className={styles.heroTrust}>
                    {[
                      ["Access", "No signup"],
                      ["Session", "2 hours"],
                      ["Payments", "Simulated"],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt>{tSite(label)}</dt>
                        <dd>{tSite(value)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null
              }
            />
            <figure
              data-graphite-panel
              className={styles.heroPreview}
              data-demo-hero
              data-marketing-reveal
              aria-labelledby="demo-preview-caption"
            >
              <SaasProductShowcase
                product="demo"
                priority
                sizes="(min-width: 91.5rem) 810px, (min-width: 64rem) 57vw, 94vw"
              />
              <figcaption id="demo-preview-caption">
                <span>{tSite("Starter Pro")}</span>
                <span>
                  {tSite("Desktop")} ·{" "}
                  {tSite("Indigo Ledger palette · Fictional data")}
                </span>
              </figcaption>
            </figure>
            <nav
              className={styles.demoNav}
              aria-label={tSite("Choose a starter demo")}
            >
              {demoChoices.map(({ id, label, kind, capture, accent }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  data-mono-accent={accent}
                  data-mono-product-link
                >
                  <span className={styles.choicePreview} aria-hidden="true">
                    <Image
                      src={capture}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 96px, 46vw"
                    />
                  </span>
                  <span className={styles.choiceLabel}>
                    <span className={styles.choiceName}>
                      {tSite(label)}
                      <ArrowDown
                        className={styles.choiceArrow}
                        aria-hidden="true"
                      />
                    </span>
                    <span className={styles.choiceKind}>
                      {tSite(
                        id === "demo-pro" && !livePro ? "Product tour" : kind,
                      )}
                    </span>
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </Container>
      </MarketingHeroBand>

      <MarketingSectionShell
        width="full"
        spacing="compact"
        className={styles.demoSection}
        aria-label={tSite("Choose a starter demo")}
      >
        <Container>
          <article
            id="demo-pro"
            tabIndex={-1}
            aria-labelledby="demo-pro-title"
            data-resource-tone="ink"
            className={`${styles.demoCard} ${resourceStyles.panel} overflow-hidden border border-border-subtle bg-surface`}
          >
            <div className={styles.proHeader}>
              <div className={styles.proCopy}>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                  <span className="font-mono uppercase tracking-widest">
                    {tSite("Connected workspace")}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${livePro ? "bg-primary" : "bg-muted-foreground"}`}
                    />
                    {tSite(livePro ? "Interactive demo" : "Product tour")}
                  </span>
                </div>
                <h2
                  id="demo-pro-title"
                  className="mt-5 font-brand text-3xl font-semibold tracking-tight sm:text-4xl"
                >
                  {tSite("Starter Pro")}
                </h2>
                <p className="mt-4 max-w-lg text-[15px] leading-7 text-muted-foreground">
                  {tSite(
                    "Create projects, explore team permissions and preview an upgrade. Your saved workspace changes stay private for two hours.",
                  )}
                </p>
              </div>
              <div className={styles.proActions}>
                <p className={styles.offerPrice}>
                  {tSite(PRODUCT_DISPLAY["starter-pro"].priceLabel)}
                  <span>{tSite("One-time payment · VAT included")}</span>
                </p>
                <div className="mt-7 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  {livePro ? (
                    <ProDemoLink variant="default">
                      {tSite("Open Pro demo")}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </ProDemoLink>
                  ) : (
                    <Button asChild size="lg">
                      <Link href="/starters/pro#product-tour">
                        <Play className="size-3.5" aria-hidden="true" />
                        {tSite("Watch Pro tour")}
                      </Link>
                    </Button>
                  )}
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className={styles.secondaryButton}
                  >
                    <Link href="/starters/pro#purchase">
                      {tSite("Explore the source")}
                    </Link>
                  </Button>
                </div>
                <p className="mt-4 text-xs leading-6 text-muted-foreground">
                  {tSite(
                    livePro
                      ? "Use fictitious information only. No email or payment is sent."
                      : "Explore Starter Pro in the product tour.",
                  )}
                </p>
              </div>
            </div>

            <section
              aria-labelledby="demo-journeys-title"
              className={styles.journeySection}
            >
              <div className={styles.journeyIntro}>
                <h3 id="demo-journeys-title" className="text-sm font-semibold">
                  {tSite("Three ways to explore")}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  {tSite(
                    "Each journey opens the same private workspace experience.",
                  )}
                </p>
              </div>
              <ol className={`${styles.journeyGrid} grid md:grid-cols-3`}>
                {journeys.map((journey, index) => (
                  <li
                    key={journey.destination}
                    className={`${resourceStyles.panel} flex min-w-0 flex-col p-6 sm:p-8 lg:px-10 lg:py-7`}
                  >
                    <div className="flex items-center justify-between gap-3 text-muted-foreground">
                      <journey.icon className="size-4" aria-hidden="true" />
                      <span
                        className="font-mono text-[10px]"
                        aria-hidden="true"
                      >
                        0{tSite(index + 1)}
                      </span>
                    </div>
                    <h4 className="mt-4 text-sm font-medium">
                      {tSite(journey.title)}
                    </h4>
                    <p className="mb-3 mt-2 text-xs leading-6 text-muted-foreground">
                      {tSite(journey.description)}
                    </p>
                    {livePro ? (
                      <div className="mt-auto">
                        <ProDemoLink
                          appearance="text"
                          destination={journey.destination}
                        >
                          {tSite(journey.action)}
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </ProDemoLink>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          </article>

          <article
            id="demo-mobile"
            tabIndex={-1}
            aria-labelledby="demo-mobile-title"
            data-resource-tone="lilac"
            className={`${styles.demoCard} ${styles.mobileCard} ${resourceStyles.panel}`}
            data-marketing-reveal
          >
            <div className={styles.mobileCopy}>
              <p className={styles.productEyebrow}>
                {tSite(STARTER_PRO_MOBILE_PREVIEW.stack)}
                <span aria-hidden="true"> / </span>
                {tSite(STARTER_PRO_MOBILE_PREVIEW.status)}
              </p>
              <h2 id="demo-mobile-title">{tSite("Starter Pro Mobile")}</h2>
              <p className={styles.templateDescription}>
                {tSite(STARTER_PRO_MOBILE_PREVIEW.description)}
              </p>
              <p className={styles.offerPrice}>
                {tSite(STARTER_PRO_MOBILE_PREVIEW.priceLabel)}
                <span>{tSite(STARTER_PRO_MOBILE_PREVIEW.priceQualifier)}</span>
              </p>
              <div className={styles.templateActions}>
                <Button asChild size="lg">
                  <Link href={STARTER_PRO_MOBILE_PREVIEW.href}>
                    {tSite(STARTER_PRO_MOBILE_PREVIEW.action)}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className={styles.secondaryButton}
                >
                  <Link href={STARTER_PRO_MOBILE_PREVIEW.docsHref}>
                    {tSite("Mobile setup guide")}
                  </Link>
                </Button>
              </div>
              <p className={styles.mobileNote}>
                {tSite(
                  "Review the scope and setup guide, then run the native app in your own development environment.",
                )}
              </p>
            </div>
            <figure className={styles.mobileStage}>
              <SaasProductShowcase
                product="mobile"
                sizes="(min-width: 1024px) 440px, 85vw"
              />
              <figcaption>{tSite("iOS simulator")}</figcaption>
            </figure>
          </article>

          <article
            id="demo-free"
            tabIndex={-1}
            aria-labelledby="demo-free-title"
            data-resource-tone="mint"
            className={`${styles.demoCard} ${styles.freeCard} ${resourceStyles.panel} grid min-w-0 overflow-hidden border border-border-subtle bg-surface lg:grid-cols-[1.15fr_0.85fr]`}
          >
            <div className={`${styles.freeCopy} p-6 sm:p-8 lg:p-10`}>
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {tSite("Frontend foundation")}
              </p>
              <h2
                id="demo-free-title"
                className="mt-4 font-brand text-2xl font-semibold tracking-tight"
              >
                {tSite("Starter Free")}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
                {tSite(
                  "Explore the interface, appearance controls and SaaS screens. Connect your own backend when you are ready.",
                )}
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Dashboard, projects and account screens",
                  "Demo data and client-side interactions",
                  "No real accounts, database or payments",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-xs leading-6"
                  >
                    <Check
                      data-resource-check
                      className="mt-1 size-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {tSite(feature)}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" variant="outline">
                  <a href="https://starter-demo.pycolors.io/">
                    {tSite("Open Free demo")}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </Button>
                <Link
                  href="/starters/free"
                  className="inline-flex min-h-11 items-center text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {tSite("Starter Free details")}
                </Link>
              </div>
            </div>
            <figure
              className={`${styles.freeStage} flex min-w-0 flex-col justify-center gap-3 border-t border-border-subtle p-4 sm:p-6 lg:border-l lg:border-t-0`}
            >
              <SaasProductShowcase
                product="free"
                sizes="(min-width: 1440px) 540px, (min-width: 1024px) 40vw, 90vw"
              />
              <figcaption className="text-[11px] leading-5 text-muted-foreground">
                {tSite("Frontend demo · Fictional data")}
              </figcaption>
            </figure>
          </article>

          <article
            id="demo-template"
            tabIndex={-1}
            aria-labelledby="demo-template-title"
            data-resource-tone="lilac"
            className={`${styles.demoCard} ${styles.templateCard} ${resourceStyles.panel}`}
          >
            <div className={styles.templateCopy}>
              <p className={styles.productEyebrow}>
                {tSite("Landing page template")}
              </p>
              <h2 id="demo-template-title">{tSite("NA-AI Landing")}</h2>
              <p className={styles.templateDescription}>
                {tSite(
                  "Give your AI, analytics or SaaS product a considered marketing page. NA-AI Landing brings the sections, visuals and editable Next.js source. Make it your own, then connect your services.",
                )}
              </p>
              <p className={styles.templatePrice}>
                {tSite(PRODUCT_DISPLAY["na-ai-landing"].priceLabel)}
                <span>{tSite("One-time payment")}</span>
              </p>
              <div className={styles.templateActions}>
                <Button asChild size="lg">
                  <a href="https://na-ai.pycolors.io">
                    {tSite("Open live demo")}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className={styles.secondaryButton}
                >
                  <Link href="/templates/na-ai-landing">
                    {tSite("Explore NA-AI Landing")}
                  </Link>
                </Button>
              </div>
            </div>
            <figure className={styles.templateStage}>
              <ProductPreviewWindow label="NA-AI Landing">
                <ProductPreviewMedia
                  product="na-ai-landing"
                  sizes="(min-width: 1440px) 720px, (min-width: 1024px) 55vw, 100vw"
                />
              </ProductPreviewWindow>
              <figcaption>
                {tSite(PRODUCT_PREVIEW_MEDIA["na-ai-landing"].caption)}
              </figcaption>
            </figure>
          </article>

          <div className={`${styles.safetyNote} ${resourceStyles.panel}`}>
            <div className="flex max-w-2xl items-start gap-3">
              <ShieldCheck
                className="mt-1 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-xs leading-6 text-muted-foreground">
                {tSite(
                  "Invitations and plan upgrades are simulations. No card details are requested. The Starter Pro source licence is purchased separately.",
                )}
              </p>
            </div>
            <Link
              href="/starters"
              className="inline-flex min-h-11 shrink-0 items-center text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {tSite("Compare Free and Pro")}
            </Link>
          </div>
        </Container>
      </MarketingSectionShell>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/demo", locale);
}
