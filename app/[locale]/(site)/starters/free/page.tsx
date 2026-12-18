import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  ExternalLink,
  FolderTree,
  Layers3,
  Palette,
  Terminal,
} from "lucide-react";
import { SiteButton as Button } from "@/components/site-button";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { UI_EXPLORER_URL } from "@/lib/docs/ui-explorer";
import { Container } from "@/components/container";
import { NpmBadges } from "@/components/npm-badges";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import {
  MarketingPill,
  MarketingPillList,
} from "@/components/marketing/pill-list";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingDetailCard } from "@/components/marketing/detail-card";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { StarterFreePreview } from "@/components/starters/starter-free-preview";
import { SaasProductShowcase } from "@/components/marketing/saas-product-showcase";
import styles from "@/components/starters/starter-free.module.css";
import { cn } from "@pycolors/ui";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "@/components/marketing/commerce-framed.module.css";

const description =
  "Free Next.js SaaS starter with dashboard, project flows, auth screens and PyColors UI. Explore with demo data, customize the interface and connect your own backend.";

const metadata: Metadata = {
  title: "Free Next.js SaaS Starter",
  description,
  alternates: { canonical: "/starters/free" },
  openGraph: {
    title: "Free Next.js SaaS Starter — PyColors",
    description,
    url: "/starters/free",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Next.js SaaS Starter — PyColors",
    description,
    images: ["/seo/twitter-main.png"],
  },
};

const starterProPriceLabel = PRODUCT_DISPLAY["starter-pro"].priceLabel;
const EXTERNAL = {
  demo: "https://starter-demo.pycolors.io",
  repo: "https://github.com/pycolors-io/pycolors-starter-free",
} as const;

const quickStart = `git clone https://github.com/pycolors-io/pycolors-starter-free.git
cd pycolors-starter-free
pnpm install
pnpm dev`;

const textLink =
  "inline-flex min-h-11 items-center gap-2 rounded-[5px] text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

const screens = [
  {
    id: "dashboard",
    label: "Dashboard",
    title: "A home for your product.",
    description:
      "An overview with sample metrics, project activity and clear next actions. Start with a complete page structure and make it relevant to your product.",
    images: {
      light: "/images/starters/free/product-preview/dashboard-light.png",
      dark: "/images/starters/free/product-preview/dashboard-dark.png",
    },
    route: "/dashboard",
    points: ["Responsive app navigation", "Sample KPIs and summary cards"],
  },
  {
    id: "projects",
    label: "Projects",
    title: "Give your workflows a shape.",
    description:
      "Explore a project table, detail routes and create, rename and delete dialogs. Use the client-side examples to shape your own data workflows.",
    images: {
      light: "/images/starters/free/product-preview/projects-light.png",
      dark: "/images/starters/free/product-preview/projects-dark.png",
    },
    route: "/projects",
    points: ["Tables and contextual actions", "Dialogs and empty states"],
  },
  {
    id: "assistant",
    label: "Assistant",
    title: "Try a conversation inside your product.",
    description:
      "Explore sample replies, local agent definitions and task states. This playground runs in your browser; no AI service is connected.",
    images: {
      light: "/images/starters/free/product-preview/assistant-light.png",
      dark: "/images/starters/free/product-preview/assistant-dark.png",
    },
    route: "/assistant",
    points: ["Conversation and attachment UI", "Local agent and task previews"],
  },
  {
    id: "auth",
    label: "Authentication",
    title: "Design the first interaction.",
    description:
      "Try local sign-in, registration and password reset feedback. These interface previews do not create accounts, sessions or emails.",
    images: {
      light: "/images/starters/free/product-preview/auth-light.png",
      dark: "/images/starters/free/product-preview/auth-dark.png",
    },
    route: "/login",
    points: ["Labelled account forms", "Local validation and feedback"],
  },
  {
    id: "settings",
    label: "Settings",
    title: "Make account details feel at home.",
    description:
      "Profile, preferences and security sections with clear action hierarchy. Connect saving and session management to your own backend.",
    images: {
      light: "/images/starters/free/product-preview/settings-light.png",
      dark: "/images/starters/free/product-preview/settings-dark.png",
    },
    route: "/settings",
    points: ["Profile and security layouts", "Destructive action patterns"],
  },
  {
    id: "billing",
    label: "Billing",
    title: "Explore the paid experience.",
    description:
      "Sample plans, invoices and payment details help you design the subscription experience. Checkout and the customer portal are not connected.",
    images: {
      light: "/images/starters/free/product-preview/billing-light.png",
      dark: "/images/starters/free/product-preview/billing-dark.png",
    },
    route: "/billing",
    points: ["Plan and subscription UI", "Invoice and payment layouts"],
  },
  {
    id: "admin",
    label: "Admin",
    title: "Plan a workspace for your team.",
    description:
      "Member, role and invitation screens give your workspace a clear structure. Add real authorization and invitation delivery when you connect your services.",
    images: {
      light: "/images/starters/free/product-preview/admin-light.png",
      dark: "/images/starters/free/product-preview/admin-dark.png",
    },
    route: "/admin",
    points: ["Member and role layouts", "Invitation UI examples"],
  },
] as const;

const foundations = [
  {
    title: "Application structure",
    icon: FolderTree,
    label: "App Router",
    description: "Start with routes and layouts you can follow.",
    items: [
      "Next.js App Router with TypeScript",
      "Shared app shell and mobile navigation",
      "Feature components organized by flow",
    ],
    href: "/docs/starter/project-structure",
    link: "Explore the structure",
  },
  {
    title: "A shared design system",
    icon: Layers3,
    label: "PyColors UI",
    description: "Keep every screen speaking the same language.",
    items: [
      "PyColors UI components included",
      "Tailwind v4 and semantic color tokens",
      "Forms, tables, dialogs and sheets",
    ],
    href: "/ui",
    product: "ui",
    link: "Discover PyColors UI",
  },
  {
    title: "A focused local workflow",
    icon: Code2,
    label: "Local development",
    description: "Explore the interface before choosing services.",
    items: [
      "Mock data and client-side examples",
      "No database or API keys to explore",
      "Lint, type and build checks with pnpm verify",
    ],
    href: "/docs/starter/getting-started",
    link: "Read the starter guide",
  },
] as const;

const faqs = [
  {
    question: "What can I do with Starter Free?",
    answer:
      "Clone the source, run the app and adapt the dashboard, project flows, account screens and styles to your product. The public Starter Free repository is MIT licensed; its license is included with the source.",
  },
  {
    question: "Do authentication and payments work out of the box?",
    answer:
      "The screens use demo data and client-side state. No real account, session or payment is created. Connect your own authentication, database and payment services, or review the integration foundations in Starter Pro.",
    links: [
      {
        href: "/docs/starter/auth-concept",
        label: "Understand the auth screens",
      },
    ],
  },
  {
    question: "Do I need a database to try it?",
    answer:
      "No. Clone the repository, install its dependencies and run the development server with Node.js and pnpm. The included screens can be explored without configuring a database or external services.",
    links: [
      {
        href: "/docs/starter/installation",
        label: "Follow the installation guide",
      },
    ],
  },
  {
    question: "Can I move to Starter Pro later?",
    answer:
      "Yes. Free and Pro share the PyColors UI foundation. Bring your interface changes across deliberately and configure the Pro integrations for your product. Purchasing Pro does not automatically migrate your application or data.",
    links: [{ href: "/docs/starter/upgrade", label: "Plan the upgrade" }],
  },
] as const;

export default function StarterFreePage() {
  const tSite = useCopy();

  return (
    <main
      id="content"
      data-mono-accent="free"
      tabIndex={-1}
      className={cn(
        "bg-background text-foreground focus:outline-none",
        frame.page,
        frame.medium,
        styles.page,
        framed.page,
      )}
    >
      <Container>
        <div className={cn(frame.frame, framed.stack)}>
          <header data-marketing-hero="cool" className={frame.hero}>
            <div className={framed.breadcrumb}>
              <MarketingBreadcrumb route="/starters/free" />
            </div>
            <section className={framed.heroCopy}>
              <p className={frame.eyebrow}>
                <span>{tSite("Starter Free")}</span>
                <span aria-hidden="true">·</span>
                <span>{tSite("Open source · MIT")}</span>
              </p>
              <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
                {tSite("Your next SaaS starts here.")}
              </h1>
              <p className={frame.heroDescription}>
                {tSite(
                  "A free Next.js starter with a dashboard, project flows, auth screens and a shared design system. Shape your product with demo data, then connect the backend you choose.",
                )}
              </p>
              <div className={frame.heroActions}>
                <MarketingLinkButton>
                  <a
                    href={EXTERNAL.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {tSite("Get Starter Free")}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </MarketingLinkButton>
                <MarketingLinkButton variant="outline">
                  <a
                    href={EXTERNAL.demo}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {tSite("Open live demo")}
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                </MarketingLinkButton>
              </div>
              <p className={framed.heroNote}>
                {tSite(
                  "Full source code · No account required · Mocked auth, billing and product data",
                )}
              </p>
              <MarketingPillList
                aria-label={tSite("Starter Free technology stack")}
                className={framed.heroPills}
              >
                {[
                  "Next.js",
                  "React",
                  "TypeScript",
                  "Tailwind CSS v4",
                  "PyColors UI",
                ].map((item) => (
                  <MarketingPill key={item} className="bg-background">
                    {tSite(item)}
                  </MarketingPill>
                ))}
              </MarketingPillList>
            </section>
          </header>

          <div
            className={cn(framed.console, framed.wideSection, framed.crossed)}
          >
            <div className={framed.consoleGrid}>
              <figure data-graphite-panel className={framed.consoleFigure}>
                <SaasProductShowcase
                  product="free"
                  priority
                  sizes="(min-width: 91.5rem) 865px, (min-width: 64rem) 62vw, 94vw"
                />
                <figcaption>
                  {tSite(
                    "Captures follow your light or dark appearance with sample data. Authentication, payments and access control still need real service integrations.",
                  )}
                </figcaption>
              </figure>
              <div className={framed.consoleMain}>
                <nav aria-label={tSite("Starter Free sections")}>
                  <ol className={framed.contents}>
                    {[
                      ["#product-preview", "Product preview"],
                      ["#included", "What’s included"],
                      ["#get-started", "Get started"],
                      ["#free-vs-pro", "Free vs Pro"],
                      ["#faq", "FAQ"],
                    ].map(([href, label], index) => (
                      <li key={href}>
                        <a href={href}>
                          <span>
                            <span
                              className={framed.contentsIndex}
                              aria-hidden="true"
                            >
                              0{index + 1}
                            </span>
                            {tSite(label)}
                          </span>
                          <ArrowDown className="size-3.5" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <div className={framed.consoleFacts}>
                  <Link href="/docs/starter" className={frame.textLink}>
                    {tSite("Read the documentation")}
                    {tSite("  ")}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <MarketingSectionShell
            data-mono-band
            id="product-preview"
            width="full"
            className={cn(framed.chapter, framed.wideSection)}
            aria-labelledby="preview-heading"
          >
            <MarketingSectionHeader
              titleId="preview-heading"
              align="left"
              eyebrow={tSite("Product preview")}
              title={tSite("Explore the screens. See the starting point.")}
              description={tSite(
                "Seven areas of a SaaS interface, ready to explore with demo data. Select a screen or open the live demo to try the flows.",
              )}
            />
            <div className={styles.previewPanel}>
              <StarterFreePreview
                screens={screens.map((screen) => ({
                  id: screen.id,
                  label: screen.label,
                  content: (
                    <figure
                      className={`grid min-w-0 lg:grid-cols-[minmax(0,1fr)_19rem] ${styles.screenFigure}`}
                    >
                      <div
                        className={`flex min-w-0 items-center p-3 sm:p-6 ${styles.screenStage}`}
                      >
                        <div className="relative aspect-16/10 w-full overflow-hidden rounded-[3px] border border-border-subtle bg-background shadow-sm">
                          <Image
                            src={screen.images.light}
                            alt={tSite(
                              "Starter Free {value0} interface with demonstration data, light theme",
                              {
                                value0: tSite(screen.label).toLocaleLowerCase(
                                  tSite.locale,
                                ),
                              },
                            )}
                            data-preview-theme="light"
                            fill
                            loading="lazy"
                            sizes="(min-width: 91.5rem) 1048px, (min-width: 64rem) 75vw, 94vw"
                            className="object-contain dark:hidden"
                          />
                          <Image
                            src={screen.images.dark}
                            alt={tSite(
                              "Starter Free {value0} interface with demonstration data, dark theme",
                              {
                                value0: tSite(screen.label).toLocaleLowerCase(
                                  tSite.locale,
                                ),
                              },
                            )}
                            data-preview-theme="dark"
                            fill
                            loading="lazy"
                            sizes="(min-width: 91.5rem) 1048px, (min-width: 64rem) 75vw, 94vw"
                            className="hidden object-contain dark:block"
                          />
                        </div>
                      </div>
                      <figcaption className="flex flex-col p-5 sm:p-7">
                        <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                          <span className="font-mono">
                            {tSite(screen.route)}
                          </span>
                          <span>{tSite("UI preview")}</span>
                        </div>
                        <h3 className="mt-5 text-xl font-semibold tracking-subheading">
                          {tSite(screen.title)}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                          {tSite(screen.description)}
                        </p>
                        <ul className="mt-5 space-y-3">
                          {screen.points.map((point) => (
                            <MarketingCheckItem key={point}>
                              {tSite(point)}
                            </MarketingCheckItem>
                          ))}
                        </ul>
                        <div className="mt-auto pt-6">
                          <a
                            href={`${EXTERNAL.demo}${screen.route}`}
                            data-mono-product-link
                            target="_blank"
                            rel="noreferrer noopener"
                            className={styles.cardAction}
                          >
                            {tSite("Try ")}
                            {tSite(screen.label).toLocaleLowerCase(
                              tSite.locale,
                            )}
                            <ArrowUpRight
                              className="size-4"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </figcaption>
                    </figure>
                  ),
                }))}
              />
            </div>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">
              {tSite(
                "Captures follow your light or dark appearance with sample data. Authentication, payments and access control still need real service integrations.",
              )}
            </p>
          </MarketingSectionShell>

          <MarketingSectionShell
            id="included"
            width="full"
            className={cn(framed.chapter, framed.wideSection)}
            aria-labelledby="included-heading"
          >
            <MarketingSectionHeader
              titleId="included-heading"
              align="left"
              eyebrow={tSite("What’s included")}
              title={tSite("A connected foundation for your first screens.")}
              description={tSite(
                "Keep the structure, adapt the components and build on the same UI system used across PyColors.",
              )}
            />
            <div className="grid gap-6 lg:grid-cols-3">
              {foundations.map(({ icon: Icon, ...item }) => (
                <MarketingDetailCard
                  key={item.title}
                  className={styles.foundationCard}
                  title={tSite(item.title)}
                  description={tSite(item.description)}
                  icon={<Icon />}
                  eyebrow={tSite(item.label)}
                  footer={
                    <Link
                      href={item.href}
                      className={styles.cardAction}
                      data-catalog-action={
                        "product" in item ? "product" : undefined
                      }
                      data-catalog-product={
                        "product" in item ? item.product : undefined
                      }
                    >
                      {tSite(item.link)}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  }
                >
                  <ul className="space-y-3">
                    {item.items.map((point) => (
                      <MarketingCheckItem key={point}>
                        {tSite(point)}
                      </MarketingCheckItem>
                    ))}
                  </ul>
                </MarketingDetailCard>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <NpmBadges packageName="@pycolors/ui" size="sm" />
              <p className="text-xs leading-6 text-muted-foreground">
                {tSite(
                  "PyColors UI · Versioned · documented · tested · actively maintained",
                )}
              </p>
              <a
                href={UI_EXPLORER_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-description={tSite("Opens in a new tab")}
                className={`${textLink} shrink-0 text-xs`}
              >
                {tSite("Open UI Explorer")}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </MarketingSectionShell>

          <MarketingSectionShell
            data-mono-band
            id="get-started"
            width="full"
            className={cn(framed.chapter, framed.crossed)}
            aria-labelledby="setup-heading"
          >
            <MarketingSectionHeader
              titleId="setup-heading"
              align="left"
              eyebrow={tSite("Get started")}
              title={tSite("From repository to running app.")}
              description={tSite(
                "Start locally, explore the sample flows and make your first screen your own.",
              )}
            />
            <div
              className={`grid overflow-hidden border border-border-subtle lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] ${styles.setupPanel}`}
            >
              <div className="p-6 sm:p-8">
                <ol className="space-y-6">
                  {[
                    {
                      title: "Clone and run",
                      detail:
                        "Use Node.js and the pnpm version declared in the starter’s package.json.",
                    },
                    {
                      title: "Explore the demo data",
                      detail:
                        "Open the dashboard, try the project dialogs and inspect the account screens.",
                    },
                    {
                      title: "Make it your product",
                      detail:
                        "Update the copy, adjust your theme and connect the services your app needs.",
                    },
                  ].map((step, index) => (
                    <li key={step.title} className="flex items-start gap-4">
                      <span className="grid size-7 shrink-0 place-items-center rounded-[5px] border border-border-subtle font-mono text-[11px] text-muted-foreground">
                        0{tSite(index + 1)}
                      </span>
                      <div>
                        <h3 className="text-sm font-medium leading-7">
                          {tSite(step.title)}
                        </h3>
                        <p className="mt-1 text-xs leading-6 text-muted-foreground">
                          {tSite(step.detail)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  href="/docs/starter/installation"
                  className={`${styles.cardAction} mt-6`}
                >
                  {tSite("Installation guide")}
                  {tSite("  ")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="flex min-w-0 flex-col border-t border-border-subtle bg-surface-muted/20 lg:border-l lg:border-t-0">
                <DynamicCodeBlock
                  lang="bash"
                  code={quickStart}
                  options={{
                    themes: { light: "github-light", dark: "github-dark" },
                  }}
                  codeblock={{
                    title: "Terminal",
                    icon: <Terminal aria-hidden="true" className="size-4" />,
                    allowCopy: true,
                    className:
                      "m-0 flex flex-1 flex-col rounded-none border-0 bg-transparent shadow-none [&>div:first-child]:h-14 [&_button]:size-11",
                    viewportProps: {
                      "aria-label": "Starter Free setup commands",
                      className:
                        "flex-1 py-7 [&_pre]:text-xs [&_pre]:leading-8 sm:[&_pre]:text-sm",
                    },
                  }}
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border-subtle px-5 py-4 text-xs text-muted-foreground sm:px-7">
                  <span>{tSite("Local preview")}</span>
                  <code className="text-foreground">http://localhost:3000</code>
                </div>
              </div>
            </div>
          </MarketingSectionShell>

          <MarketingSectionShell
            id="free-vs-pro"
            width="full"
            className={cn(framed.chapter, framed.wideSection)}
            aria-labelledby="comparison-heading"
          >
            <MarketingSectionHeader
              titleId="comparison-heading"
              align="left"
              eyebrow={tSite("Free vs Pro")}
              title={tSite("Choose the foundation for your next step.")}
              description={tSite(
                "Keep Free while shaping the interface. Consider Pro when real accounts and subscriptions become the next implementation step.",
              )}
              action={
                <Link
                  href="/starters/pro#free-vs-pro"
                  className={textLink}
                  data-catalog-action="product"
                  data-catalog-product="starter-pro"
                >
                  {tSite("Compare all features")}{" "}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <div
              className={`grid gap-5 md:grid-cols-2 ${styles.comparisonGrid}`}
            >
              <div className="flex flex-col bg-background p-6 sm:p-8 md:row-span-5 md:grid md:grid-rows-subgrid md:gap-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {tSite("Starter Free")}
                </p>
                <h3 className="mt-3 text-xl font-semibold tracking-subheading">
                  {tSite("Shape the product experience.")}
                </h3>
                <p className="mt-5 flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-semibold tracking-tight">
                    {tSite("Free")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tSite("Public repository · MIT")}
                  </span>
                </p>
                <ul className="my-6 space-y-3">
                  {[
                    "Dashboard, projects and account UI",
                    "Mocked auth, billing and product data",
                    "Connect your own backend and services",
                  ].map((point) => (
                    <MarketingCheckItem key={point}>
                      {tSite(point)}
                    </MarketingCheckItem>
                  ))}
                </ul>
                <div className="mt-auto pt-2 md:mt-0 md:self-start">
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className={`${styles.cardAction} w-full sm:w-auto`}
                  >
                    <a
                      href={EXTERNAL.repo}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {tSite("Clone the repository")}
                      {tSite("  ")}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </div>
              <div
                className={`flex flex-col p-6 sm:p-8 md:row-span-5 md:grid md:grid-rows-subgrid md:gap-0 ${styles.proCard}`}
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {tSite("Starter Pro")}
                </p>
                <h3 className="mt-3 text-xl font-semibold tracking-subheading">
                  {tSite("Start with auth and billing foundations.")}
                </h3>
                <p className="mt-5 flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-semibold tracking-tight">
                    {tSite(starterProPriceLabel)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tSite("One-time source licence")}
                  </span>
                </p>
                <ul className="my-6 space-y-3">
                  {[
                    "Better Auth sessions and protected routes",
                    "Stripe Checkout, portal and webhooks",
                    "Prisma and PostgreSQL foundations",
                  ].map((point) => (
                    <MarketingCheckItem key={point}>
                      {tSite(point)}
                    </MarketingCheckItem>
                  ))}
                </ul>
                <div className="mt-auto flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center md:mt-0 md:self-start">
                  <BuyStarterProButton
                    fullWidth={false}
                    className={`${styles.cardAction} w-full sm:w-auto`}
                  />
                  <Link
                    href="/starters/pro"
                    data-catalog-action="product"
                    data-catalog-product="starter-pro"
                    className={`${styles.cardAction} ${styles.secondaryAction}`}
                  >
                    {tSite("Explore Pro")}
                    {tSite("  ")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-4xl text-xs leading-6 text-muted-foreground">
              {tSite(
                "Pro is source code. You still configure the providers, build your product logic and validate the integrations before launch. Moving from Free requires bringing your changes across; it is not an automatic migration.",
              )}
            </p>
          </MarketingSectionShell>

          <MarketingFaqSection
            id="faq"
            width="full"
            className={cn(framed.faqSection, framed.crossed)}
            aria-labelledby="faq-heading"
          >
            <MarketingFaq
              titleId="faq-heading"
              className={framed.faq}
              title={tSite("Before you start.")}
              description={tSite(
                "A few details about the source, the demo data and your next steps.",
              )}
              items={faqs}
            />
          </MarketingFaqSection>

          <MarketingSectionShell
            width="full"
            className={cn(framed.chapter, framed.wideSection)}
            aria-labelledby="next-heading"
          >
            <MarketingSectionHeader
              titleId="next-heading"
              align="left"
              title={tSite("Make the starting point your own.")}
              description={tSite(
                "Use the same components and colors as you expand your app.",
              )}
            />
            <div className={`grid gap-4 md:grid-cols-3 ${styles.resourceGrid}`}>
              {[
                {
                  title: "Customize your theme",
                  description:
                    "Explore colors and type before applying them to your app.",
                  href: "/tools/theme-builder",
                  accent: "tool",
                  icon: Palette,
                },
                {
                  title: "Add your next screen",
                  description:
                    "Reuse application blocks built with PyColors UI.",
                  href: "/blocks",
                  product: "blocks",
                  accent: "blocks",
                  icon: Layers3,
                },
                {
                  title: "Follow the documentation",
                  description:
                    "Find setup steps, project structure and integration concepts.",
                  href: "/docs/starter",
                  accent: "free",
                  icon: BookOpen,
                },
              ].map(({ icon: Icon, ...item }) => (
                <Link
                  key={item.href}
                  href={item.href}
                  data-catalog-action={item.product ? "product" : undefined}
                  data-catalog-product={item.product}
                  data-mono-accent={item.accent}
                  data-mono-product-link
                  className="group bg-background p-6 transition-colors hover:bg-surface-muted/40 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring sm:p-7"
                >
                  <div className="flex items-center justify-between text-muted-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-sm font-semibold">
                    {tSite(item.title)}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {tSite(item.description)}
                  </p>
                  <span className={styles.resourceAction} aria-hidden="true">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              ))}
            </div>
          </MarketingSectionShell>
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
  return localizePageMetadata(metadata, "/starters/free", locale);
}
