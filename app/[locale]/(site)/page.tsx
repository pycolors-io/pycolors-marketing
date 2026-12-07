import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { localizedAlternates } from "@/lib/i18n/routes";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { SaasProductShowcase } from "@/components/marketing/saas-product-showcase";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Columns3,
  Code2,
  ExternalLink,
  Layers3,
  Package,
  Plus,
  Palette,
  PanelsTopLeft,
  Server,
  Smartphone,
  Check,
  ChevronDown,
} from "lucide-react";
import { Badge, cn } from "@pycolors/ui";
import { ProductDeviceFrame } from "@/components/marketing/product-device-frame";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/container";
import { PageHero } from "@/components/marketing/page-hero";
import effects from "@/components/marketing/product-light.module.css";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingDetailCard } from "@/components/marketing/detail-card";
import { HomeProductCapture } from "@/components/marketing/home-product-capture";
import { HomeProductMosaic } from "@/components/marketing/home-product-mosaic";
import { HomeProductCatalog } from "@/components/marketing/home-product-catalog";
import { HomeCatalogGuide } from "@/components/marketing/home-catalog-guide";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { STARTER_PRO_MOBILE_PREVIEW as mobile } from "@/lib/products/starter-pro-mobile-preview";
import { STARTER_PRO_SERVICES } from "@/lib/products/starter-pro-services";
import { UI_VERSION } from "@/lib/version";
import { MARKETING_BRAND } from "@/lib/brand-identity";
import {
  uiComponentCount,
  uiComponentGroups,
} from "@/lib/docs/ui-component-groups";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import {
  LATEST_MARKETING_RELEASE,
  MARKETING_RELEASE_HREF,
} from "@/lib/marketing-release";
import { generateBreadcrumbJsonLd } from "@/lib/seo/breadcrumb";
import styles from "@/components/marketing/home.module.css";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "./home-framed.module.css";
import { SITE_TITLE, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/seo/website";
import { ProductPreviewMedia } from "@/components/marketing/product-preview-media";
import {
  getProductPreviewAddress,
  PRODUCT_PREVIEW_MEDIA,
} from "@/lib/products/product-preview-media";
import { ProductStudioReference } from "@/components/marketing/product-studio-reference";
import { HomeProductJourney } from "@/components/marketing/home-product-journey";
import { HomeAnnouncement } from "@/components/marketing/home-announcement";
import { FibonacciBackground } from "@/components/marketing/fibonacci-background";
import { GraphiteTitle } from "@/components/marketing/graphite-title";
import { HomeSystemSequence } from "@/components/marketing/home-system-sequence";
import { StarterSourceDocs } from "@/components/starters/starter-source-docs";

const metadata: Metadata = {
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "https://pycolors.io",
    languages: localizedAlternates("home", "en").languages,
  },

  openGraph: {
    locale: "en_US",
    alternateLocale: "fr_FR",
    title: SITE_TITLE,

    description: SITE_DESCRIPTION,
    url: "https://pycolors.io",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/seo/twitter-main.png"],
  },
};

const linkClass =
  "inline-flex min-h-11 min-w-11 items-center gap-2 rounded-[3px] py-2 text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

function ResourceLink({
  href,
  children,
}: Readonly<{ href: string; children: string }>) {
  const tSite = useCopy();

  return (
    <Link
      href={href}
      className="group/resource flex min-h-12 w-full items-center justify-between gap-3 rounded-md px-2.5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
    >
      <span className="min-w-0">{tSite(children)}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover/resource:text-foreground motion-reduce:transition-none"
      />
    </Link>
  );
}

const sectionHeaderClass = cn(
  styles.sectionHeader,
  "[&_h2]:max-w-2xl [&_p]:max-w-2xl [&_[data-slot=badge]]:rounded-none [&_[data-slot=badge]]:border-0 [&_[data-slot=badge]]:bg-transparent [&_[data-slot=badge]]:px-0 [&_[data-slot=badge]]:text-muted-foreground",
);

const starterPro = PRODUCT_DISPLAY["starter-pro"];
const starterDemo = "https://starter-demo.pycolors.io";

const connectedProducts = [
  {
    product: mobile,
    titleId: "home-mobile-product-title",
    icon: Smartphone,
    capture: "mobile",
    description: "Native iOS and Android, with a compatible backend.",
    guide: "Mobile setup guide",
    details: [
      "Native iOS and Android interface",
      "Compatible backend included",
      "Setup guides included",
    ],
  },
  {
    product: mobile.bundle,
    titleId: "home-fullstack-product-title",
    icon: Layers3,
    capture: "fullstack",
    description: "Web and Mobile, built around the same accounts and data.",
    guide: "Fullstack setup guide",
    details: [
      "Web and native iOS/Android",
      "Same accounts and data",
      "Setup guides included",
    ],
  },
] as const;

const startingPoints = [
  {
    product: "Templates",
    capture: "na-ai-landing",
    situation: "Launch a focused landing page.",
    value: "Present your SaaS offer with an editable frontend.",
    detail: PRODUCT_DISPLAY["na-ai-landing"].name,
    href: "/templates/na-ai-landing",
    action: "View NA-AI template",
  },
  {
    product: "PyColors UI",
    capture: "ui",
    situation: "Build inside your existing app.",
    value: "Compose custom screens with public components and semantic tokens.",
    detail: "Public UI foundation",
    href: "/ui",
    action: "Explore PyColors UI",
  },
  {
    product: "Blocks",
    capture: "blocks",
    situation: "Add a complete interface section.",
    value: "Inspect and copy reusable layouts into your application.",
    detail: "Public, copyable sections",
    href: "/blocks",
    action: "Explore Blocks",
  },
  {
    product: "PyColors Starter Free",
    capture: "starter-free",
    situation: "Explore the application experience.",
    value: "Run the SaaS frontend with mocked auth, payments and data.",
    detail: "Runnable application UX",
    href: "/starters/free",
    action: "Explore Starter Free",
  },
  {
    product: starterPro.name,
    capture: "starter-pro",
    situation: "Connect your application foundation.",
    value:
      "Start with auth, billing, database and email. Configure and validate for production.",
    detail: "Commercial SaaS foundation",
    href: "/starters/pro",
    action: "View Starter Pro",
  },
  {
    product: mobile.name,
    capture: "mobile",
    situation: "React Native · Expo",
    value: mobile.description,
    detail: mobile.priceLabel,
    href: "/starters/mobile",
    action: "Explore Starter Pro Mobile",
  },
  {
    product: mobile.bundle.name,
    capture: "fullstack",
    situation: "Web + Mobile + shared API",
    value: mobile.bundle.description,
    detail: mobile.bundle.priceLabel,
    href: mobile.bundle.href,
    action: mobile.bundle.action,
  },
] as const;

const catalogueLinks = [
  { label: "Components", href: "/ui/components" },
  { label: "Blocks", href: "/blocks" },
  { label: "Examples", href: "/ui/examples" },
  { label: "Templates", href: "/templates" },
] as const;

const trustLinks = [
  ["Public roadmap", "/roadmap"],
  ["Changelog", "/changelog"],
  ["Open source", "/open-source"],
  ["License", "/license"],
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
  ["Purchase support", "/orders/support"],
] as const;

const buyingProof = [
  {
    icon: Code2,
    title: "Source you can inspect",
    description:
      "Explore the public UI library and documentation before choosing your foundation.",
    action: "Explore PyColors UI",
    href: "/ui",
  },
  {
    icon: PanelsTopLeft,
    title: "Try the application",
    description:
      "Explore the Starter Free demo with clearly labelled mock authentication, payments and data.",
    action: "Open the Starter Free demo",
    href: starterDemo,
  },
  {
    icon: Package,
    title: "Understand your purchase",
    description:
      "Review the licence, included files, setup requirements and delivery process.",
    action: "Understand purchase and delivery",
    href: "/docs/starter-pro/delivery",
  },
] as const;

function StarterScope({ pro = false }: { pro?: boolean }) {
  const tSite = useCopy();

  const rows = pro
    ? [
        ["Interface", "FR/EN, Customize & real workspace data"],
        ["Services", "Accounts, billing, projects & team workflows"],
        ["Handover", "Validated ZIP, guides & operational checks"],
      ]
    : [
        ["Interface", "Runnable frontend"],
        ["Services", "Mock authentication, payments & data"],
        ["Next step", "Explore, customize, connect"],
      ];
  return (
    <dl className={styles.starterScope}>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{tSite(label)}</dt>
          <dd>{tSite(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The same decorative ribbon geometry as Starter Pro, owned by this hero. */
function HomeHeroWaves() {
  return (
    <svg
      className={styles.heroWaves}
      viewBox="0 0 1440 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="home-hero-spectrum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--home-hero-apricot)" />
          <stop offset="0.16" stopColor="var(--home-hero-sun)" />
          <stop offset="0.38" stopColor="var(--home-hero-rose)" />
          <stop offset="0.58" stopColor="var(--home-hero-violet)" />
          <stop offset="1" stopColor="var(--home-hero-orchid)" />
        </linearGradient>
        <clipPath id="home-hero-ribbon-clip">
          <path d="M-140 490C160 520 350 290 670 295S1120 450 1580 130L1580 620H-140Z" />
        </clipPath>
      </defs>
      <path
        d="M-140 490C160 520 350 290 670 295S1120 450 1580 130L1580 620H-140Z"
        fill="url(#home-hero-spectrum)"
      />
      <g clipPath="url(#home-hero-ribbon-clip)" className={styles.heroContours}>
        {Array.from({ length: 8 }, (_, index) => (
          <path
            key={index}
            d={`M-140 ${490 + index * 13}C160 ${520 + index * 11} 350 ${290 + index * 10} 670 ${295 + index * 10}S1120 ${450 + index * 7} 1580 ${130 + index * 12}`}
          />
        ))}
      </g>
    </svg>
  );
}

function HomeBrandMark() {
  const { path, fillRule, viewBox } = MARKETING_BRAND.symbol;

  return (
    <svg
      className={styles.homeBrandMark}
      viewBox={viewBox}
      width="14"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} fillRule={fillRule} fill="currentColor" />
    </svg>
  );
}

function HomeProductPreview() {
  const tSite = useCopy();
  return (
    <figure
      id="home-preview-web"
      className={cn(styles.heroPreview, effects.previewEntry)}
    >
      <div className={styles.heroPreviewWindow}>
        <div className={styles.studioPreviewBar}>
          <span>
            <PanelsTopLeft size={16} aria-hidden="true" />
            {tSite("Starter Pro Web")}
          </span>
          <Link href="/demo#demo-pro" prefetch={false}>
            {tSite("Explore demo")}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <SaasProductShowcase
          product="web"
          browserAddress={getProductPreviewAddress(
            PRODUCT_DISPLAY["starter-pro"].href,
            tSite.locale,
          )}
          sizes="(min-width: 1440px) 960px, (min-width: 768px) 68vw, 82vw"
          priority
        />
      </div>
      <figcaption className={styles.heroPreviewCaption}>
        {tSite(
          "Starter Pro Web on desktop and phone. Both dashboards show the same sample workspace.",
        )}
      </figcaption>
    </figure>
  );
}

function HomeComponentIndex() {
  const t = useCopy();
  return (
    <nav
      className={styles.componentIndex}
      aria-labelledby="home-component-index-label"
    >
      <div className={styles.componentIndexIntro}>
        <p id="home-component-index-label">
          <BookOpen size={16} aria-hidden="true" />
          {t("Component guides")}
        </p>
        <Link href="/ui/components" prefetch={false}>
          {t("Component playground")}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.componentIndexGroups}>
        {uiComponentGroups.map(({ id, title, components }, index) => (
          <details key={id} name="home-component-group" open={index === 0}>
            <summary>
              {t(title)}
              <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <ul>
              {components.map(([name, slug]) => (
                <li key={slug}>
                  <Link href={`/docs/ui/${slug}`} prefetch={false}>
                    <code>{name}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </nav>
  );
}

function HomeEditorialUpdates() {
  const t = useCopy();
  const date = new Intl.DateTimeFormat(t.locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${LATEST_MARKETING_RELEASE.dateISO}T00:00:00Z`));
  const stories = [
    {
      capture: "starter-pro",
      label: t(LATEST_MARKETING_RELEASE.headline),
      href: MARKETING_RELEASE_HREF,
      meta: <time dateTime={LATEST_MARKETING_RELEASE.dateISO}>{date}</time>,
    },
    {
      capture: "mobile",
      label: t("Compare Starter Pro editions"),
      href: "/pricing#source-licences",
      meta: t("Guide"),
    },
    {
      capture: "ui",
      label: t("Component guides"),
      href: "/ui/components",
      meta: t("PyColors UI"),
    },
  ] as const;
  return (
    <aside
      className={styles.azurUpdates}
      aria-labelledby="home-updates-heading"
    >
      <h2 id="home-updates-heading">{t("In the spotlight")}</h2>
      <ul>
        {stories.map((story) => (
          <li key={story.href}>
            <Link href={story.href} prefetch={false}>
              <div className={styles.azurStoryMedia} aria-hidden="true">
                <HomeProductCapture
                  product={story.capture}
                  sizes={
                    story.capture === "starter-pro"
                      ? "(min-width: 1440px) 740px, (min-width: 960px) 55vw, 86vw"
                      : "(min-width: 960px) 245px, 180px"
                  }
                />
              </div>
              <div className={styles.azurStoryCopy}>
                <span className={styles.azurStoryMeta}>{story.meta}</span>
                <h3>{story.label}</h3>
              </div>
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function HomePage() {
  const tSite = useCopy();

  const breadcrumb = generateBreadcrumbJsonLd([{ label: "Home", href: "/" }]);

  return (
    <>
      <JsonLd id="home-breadcrumb" data={breadcrumb} />
      <Container className={cn(styles.page, frame.page, frame.wide, "pb-8")}>
        <main
          id="content"
          tabIndex={-1}
          className={cn(frame.frame, framed.main, "w-full min-w-0")}
        >
          <section className={cn(styles.hero, framed.hero)} data-home-hero>
            <div className={styles.heroAtmosphere} aria-hidden="true">
              <div className={styles.heroGlow} />
              <HomeHeroWaves />
            </div>
            <FibonacciBackground />
            <div className={styles.heroGrid}>
              <div className={styles.heroIntroduction}>
                <div className={styles.heroMeta}>
                  <span className={styles.azurProductName}>
                    {tSite("Starter Pro Web")}
                  </span>
                  <Link
                    href="/ui"
                    prefetch={false}
                    className={styles.studioPackage}
                  >
                    <Package
                      className={styles.packageIcon}
                      size={16}
                      aria-hidden="true"
                    />
                    <HomeBrandMark />
                    <code>@pycolors/ui</code> <span>v{UI_VERSION}</span>
                  </Link>
                  <HomeAnnouncement />
                </div>
                <PageHero
                  variant="compact"
                  composition="original"
                  maxWidth="4xl"
                  align="center"
                  className={`${styles.heroCopy} ${effects.copyEntry}`}
                  contentClassName={styles.heroContent}
                  badges={[
                    {
                      label: `npm · @pycolors/ui v${UI_VERSION}`,
                      icon: <Package className="size-3.5" aria-hidden="true" />,
                    },
                  ]}
                  actionsClassName={styles.heroActions}
                  badgesClassName={styles.heroBadges}
                  title={
                    <>
                      <span
                        className={styles.signatureTitle}
                        data-home-heading="signature"
                      >
                        <GraphiteTitle phrase={tSite("SaaS")}>
                          {tSite(SITE_TAGLINE)}
                        </GraphiteTitle>
                      </span>
                      <span
                        className={styles.monoTitle}
                        data-home-heading="mono"
                      >
                        {tSite("Build your next SaaS,")}{" "}
                        <span className={styles.monoSubtitle}>
                          {tSite("one screen at a time.")}
                        </span>
                      </span>
                      <span
                        className={styles.horizonTitle}
                        data-home-heading="horizon"
                      >
                        <GraphiteTitle phrase={tSite("working dashboard")}>
                          {tSite("Start with a working dashboard.")}
                        </GraphiteTitle>
                      </span>
                      <span
                        className={styles.azurTitle}
                        data-home-heading="azur"
                      >
                        {tSite("One workspace for your team and its projects.")}
                      </span>
                    </>
                  }
                  description={tSite(
                    "Components and starters for your next SaaS. Built with React and Next.js, on one shared design system.",
                  )}
                  extra={
                    <div className={styles.heroProof}>
                      {[
                        "Public UI foundation",
                        "Source you can inspect",
                        "Free starting point",
                      ].map((label) => (
                        <span key={label}>
                          <Check className="size-3.5" aria-hidden="true" />
                          {tSite(label)}
                        </span>
                      ))}
                    </div>
                  }
                  extraClassName={cn("mt-6", styles.heroProofContainer)}
                  actions={
                    <MarketingActionGroup align="center" className="w-full">
                      <MarketingLinkButton className={effects.primaryAction}>
                        <a href="#start-with-pycolors">
                          {tSite("Choose your starting point")}
                        </a>
                      </MarketingLinkButton>
                      <MarketingLinkButton
                        variant="outline"
                        className="motion-reduce:transition-none"
                      >
                        <Link href="/starters/free">
                          {tSite("Explore Starter Free")}
                        </Link>
                      </MarketingLinkButton>
                    </MarketingActionGroup>
                  }
                />
                <div className={styles.horizonActions}>
                  <Link href="/pricing">
                    {tSite("View pricing")}{" "}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href="/demo">{tSite("Explore demo")}</Link>
                </div>
                <div className={styles.monoPitch}>
                  <p>
                    {tSite(
                      "Explore React components, copy a block or start from a working Next.js app. Try the screens before you choose your source code.",
                    )}
                  </p>
                  <div className={styles.monoActions}>
                    <MarketingLinkButton>
                      <a href="#home-product-catalog">
                        {tSite("Explore the products")}
                        <ChevronDown size={15} aria-hidden="true" />
                      </a>
                    </MarketingLinkButton>
                    <MarketingLinkButton variant="outline">
                      <Link href="/demo">{tSite("Explore the demo")}</Link>
                    </MarketingLinkButton>
                  </div>
                  <nav
                    className={styles.monoInventory}
                    aria-label={tSite("Browse the library")}
                  >
                    {[
                      {
                        href: "/ui/components",
                        accent: "ui",
                        icon: PanelsTopLeft,
                        count: uiComponentCount,
                        label: "UI Components",
                      },
                      {
                        href: "/blocks?access=free#block-catalog",
                        accent: "blocks",
                        icon: Layers3,
                        count: BLOCKS_CATALOG.length,
                        label: "public blocks",
                      },
                      {
                        href: "/ui-pro",
                        accent: "projects",
                        icon: Columns3,
                        count: projectsCompositions.length,
                        label: "Projects compositions",
                      },
                    ].map(({ href, count, label, accent, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        prefetch={false}
                        data-mono-accent={accent}
                        data-mono-product-link
                      >
                        <Icon size={16} aria-hidden="true" />
                        <strong>{count}</strong> <span>{tSite(label)}</span>
                      </Link>
                    ))}
                  </nav>
                </div>
                <Link className={styles.azurDemo} href="/demo#demo-pro">
                  <ArrowRight size={18} aria-hidden="true" />
                  {tSite("Explore demo")}
                </Link>
              </div>
              <div className={styles.heroVisual}>
                <div className={styles.studioCatalogueNav}>
                  <span>{tSite("Catalog")}</span>
                  <nav aria-label={tSite("Catalog")}>
                    {catalogueLinks.map(({ label, href }) => (
                      <Link key={href} href={href} prefetch={false}>
                        <span>{tSite(label)}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ))}
                  </nav>
                </div>
                <HomeProductPreview />
              </div>
            </div>
          </section>
          <HomeProductMosaic />
          <HomeEditorialUpdates />
          <HomeProductCatalog />
          <HomeCatalogGuide />

          <MarketingSectionShell
            id="start-with-pycolors"
            spacing="default"
            width="full"
            aria-labelledby="home-start-heading"
            className={cn(styles.section, styles.journeySection, framed.band)}
          >
            <HomeProductJourney
              count={startingPoints.length}
              introduction={
                <MarketingSectionHeader
                  titleId="home-start-heading"
                  eyebrow={tSite("One system. Seven entry points.")}
                  title={tSite("Start with what your project needs now.")}
                  description={tSite(
                    "From a single component to a complete application foundation. Choose the scope that fits your next step.",
                  )}
                  align="center"
                  className={sectionHeaderClass}
                />
              }
              footer={
                <div className={styles.startingPointsFooter}>
                  <span>
                    <Layers3 className="size-3.5" aria-hidden="true" />
                    {tSite("One shared design system.")}
                  </span>
                  <p>
                    {tSite(
                      "Start at any layer. Build on it as your product grows.",
                    )}
                  </p>
                </div>
              }
            >
              <ol
                aria-label={tSite("PyColors starting points")}
                className={styles.startingPoints}
              >
                {startingPoints.map((point) => (
                  <li
                    data-home-product
                    key={point.product}
                    className={styles.startingPoint}
                  >
                    <div className={styles.productVisual}>
                      <HomeProductCapture
                        product={point.capture}
                        sizes="(min-width: 1024px) 384px, 85vw"
                      />
                    </div>
                    <div className={styles.productHeading}>
                      <h3>{tSite(point.product)}</h3>
                      <p>{tSite(point.detail)}</p>
                    </div>
                    <div className={styles.productDescription}>
                      <p className="text-[13px] font-medium leading-6">
                        {tSite(point.situation)}
                      </p>
                      <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
                        {tSite(point.value)}
                      </p>
                    </div>
                    <Link
                      href={point.href}
                      className={cn(linkClass, styles.productLink)}
                    >
                      {tSite(point.action)}
                      <span
                        className={styles.productLinkIcon}
                        aria-hidden="true"
                      >
                        <ArrowRight className="size-3.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </HomeProductJourney>
          </MarketingSectionShell>

          <MarketingSectionShell
            id="starter-pro-mobile"
            data-signature-band
            width="full"
            aria-labelledby="home-mobile-heading"
            className={cn(styles.section, styles.connectedChapter, framed.band)}
          >
            <MarketingSectionHeader
              titleId="home-mobile-heading"
              eyebrow={tSite("Starter Pro source licences")}
              title={tSite("Your next application. Web, Mobile, or both.")}
              description={tSite(
                "Choose native iOS and Android source with its backend, or bring Web and Mobile together around the same accounts and data.",
              )}
              align="left"
              className={sectionHeaderClass}
            />
            <div className={styles.connectedProducts}>
              {connectedProducts.map(
                ({
                  product,
                  titleId,
                  icon: Icon,
                  capture,
                  description,
                  guide,
                  details,
                }) => (
                  <article
                    key={product.slug}
                    aria-labelledby={titleId}
                    data-native-product={product.slug}
                    className={styles.connectedProduct}
                  >
                    <header className={styles.connectedSummary}>
                      <div className={styles.connectedMeta}>
                        <span>
                          <Icon className="size-4" aria-hidden="true" />
                          {tSite(product.stack)}
                        </span>
                        <span>{tSite(product.status)}</span>
                      </div>
                      <h3 id={titleId}>{tSite(product.name)}</h3>
                      <p>{tSite(description)}</p>
                    </header>
                    <figure className={styles.connectedVisual}>
                      <HomeProductCapture
                        product={capture}
                        sizes="(min-width: 1024px) 560px, 85vw"
                      />
                      <figcaption>
                        {capture === "mobile"
                          ? tSite("Native application")
                          : tSite("Starter Pro Web")}{" "}
                        · iOS
                      </figcaption>
                    </figure>
                    <ul className={styles.connectedDetails}>
                      {details.map((detail) => (
                        <li key={detail}>
                          <Check
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          {tSite(detail)}
                        </li>
                      ))}
                    </ul>
                    <footer className={styles.connectedFooter}>
                      <p className={styles.connectedPrice}>
                        <strong>{product.priceLabel}</strong>
                        <span>{tSite(product.priceQualifier)}</span>
                      </p>
                      <div className={styles.connectedActions}>
                        <Link
                          href={product.href}
                          className={styles.connectedPrimary}
                        >
                          {tSite(product.action)}
                          <ArrowUpRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                        <Link
                          href={product.docsHref}
                          className={styles.connectedGuide}
                        >
                          {tSite(guide)}
                          <ArrowRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </footer>
                  </article>
                ),
              )}
            </div>
            <p className={styles.connectedScope}>
              {tSite(
                "Mobile includes a compatible backend. Fullstack adds the Web interface with the same accounts and data.",
              )}
              <Link href="/pricing#source-licences" className={linkClass}>
                {tSite("Compare source licences")}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </p>
          </MarketingSectionShell>

          <MarketingSectionShell
            id="what-you-get"
            spacing="default"
            width="full"
            aria-labelledby="home-foundations-heading"
            className={cn(
              styles.section,
              styles.colorChapter,
              styles.foundationScroll,
              framed.band,
            )}
          >
            <MarketingSectionHeader
              titleId="home-foundations-heading"
              eyebrow={tSite("Inspect the foundation")}
              title={tSite("From the interface to your implementation.")}
              description={tSite(
                "Explore public components in the UI Explorer. Use the documentation to install, theme and compose them in your application.",
              )}
              align="left"
              action={
                <MarketingLinkButton variant="outline">
                  <a href="https://ui.pycolors.io">
                    {tSite("Open UI Explorer")}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </MarketingLinkButton>
              }
              className={cn(sectionHeaderClass, styles.foundationHeader)}
            />
            <HomeSystemSequence
              captures={{
                components: (
                  <HomeProductCapture
                    product="ui"
                    sizes="(min-width: 1024px) 760px, 85vw"
                  />
                ),
                blocks: (
                  <HomeProductCapture
                    product="blocks"
                    sizes="(min-width: 1024px) 760px, 85vw"
                  />
                ),
                application: (
                  <HomeProductCapture
                    product="starter-free"
                    sizes="(min-width: 1024px) 760px, 85vw"
                  />
                ),
              }}
              labels={{
                components: tSite("UI components"),
                blocks: tSite("Reusable blocks"),
                application: tSite("Application starters"),
                preview: tSite("Composition preview"),
              }}
            />
            <HomeComponentIndex />
            <div className={cn(styles.foundations, framed.cells)}>
              <MarketingDetailCard
                className={styles.foundationCard}
                title={tSite("Components and states")}
                eyebrow={tSite("Public primitives")}
                icon={<Code2 />}
                description={tSite(
                  "Inspect component APIs, interaction states and keyboard behavior in the public UI Explorer.",
                )}
                footer={
                  <ul className="divide-y divide-border-subtle">
                    <li>
                      <ResourceLink href="/docs/ui/installation">
                        {tSite("Read the installation guide")}
                      </ResourceLink>
                    </li>
                    <li>
                      <ResourceLink href="/docs/ui/accessibility">
                        {tSite("Read accessibility guidance")}
                      </ResourceLink>
                    </li>
                    <li>
                      <ResourceLink href="/docs/ui/storybook">
                        {tSite("Read the UI Explorer guide")}
                      </ResourceLink>
                    </li>
                  </ul>
                }
              />
              <MarketingDetailCard
                className={styles.foundationCard}
                title={tSite("Tokens and themes")}
                eyebrow={tSite("Visual foundation")}
                icon={<Palette />}
                description={tSite(
                  "The same semantic tokens support this page in light and dark. Adapt them to your product.",
                )}
                footer={
                  <ul className="divide-y divide-border-subtle">
                    <li>
                      <ResourceLink href="/docs/ui/theming">
                        {tSite("See theming documentation")}
                      </ResourceLink>
                    </li>
                    <li>
                      <ResourceLink href="/docs/design-system/tokens">
                        {tSite("Read token documentation")}
                      </ResourceLink>
                    </li>
                  </ul>
                }
              />
              <MarketingDetailCard
                className={styles.foundationCard}
                title={tSite("Product composition")}
                eyebrow={tSite("Application patterns")}
                icon={<Layers3 />}
                description={tSite(
                  "Combine primitives into your own screens, or inspect the available Starter Free application.",
                )}
                footer={
                  <ul className="divide-y divide-border-subtle">
                    <li>
                      <ResourceLink href="/docs/ui/composition">
                        {tSite("Read composition guidance")}
                      </ResourceLink>
                    </li>
                    <li>
                      <ResourceLink href="/ui/patterns">
                        {tSite("Explore UI patterns")}
                      </ResourceLink>
                    </li>
                    <li>
                      <ResourceLink href="/ui/examples">
                        {tSite("Inspect available examples")}
                      </ResourceLink>
                    </li>
                  </ul>
                }
              />
            </div>
          </MarketingSectionShell>

          <MarketingSectionShell
            id="infrastructure"
            spacing="default"
            width="full"
            aria-labelledby="home-production-heading"
            className={cn(
              styles.section,
              styles.colorChapter,
              styles.productionScroll,
              framed.band,
            )}
          >
            <MarketingSectionHeader
              titleId="home-production-heading"
              eyebrow={tSite("From evaluation to implementation")}
              title={tSite("Choose the infrastructure your project needs.")}
              description={tSite(
                "Explore app UX with Starter Free, then build on persisted workspaces, billing and project workflows with Starter Pro. Inspect the included source, validation and handover. Your launch still needs configuration, integration and production checks.",
              )}
              align="left"
              className={sectionHeaderClass}
            />
            <div className={styles.starters}>
              <article
                aria-labelledby="home-free-title"
                className={cn(styles.starterCard, styles.freeStarterCard)}
              >
                <div className={styles.starterStory}>
                  <div className={styles.starterSummary}>
                    <div className={styles.starterEyebrow}>
                      <PanelsTopLeft
                        className="size-5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <Badge variant="outline" size="sm">
                        {tSite("Free · Open source")}
                      </Badge>
                    </div>
                    <h3 id="home-free-title">
                      {tSite("PyColors Starter Free")}
                    </h3>
                    <p className={styles.starterDescription}>
                      {tSite(
                        "Inspect auth UX, dashboards, projects, settings, billing surfaces and admin flows. Authentication, payments and data are mocked.",
                      )}
                    </p>
                    <MarketingLinkButton
                      variant="outline"
                      className={styles.starterAction}
                    >
                      <a href={starterDemo}>
                        {tSite("Open the Starter Free demo")}
                        <ExternalLink
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    </MarketingLinkButton>
                  </div>
                  <figure className={styles.starterMedia}>
                    <ProductDeviceFrame
                      device="browser"
                      appearance="safari"
                      label={getProductPreviewAddress(
                        "/starters/free",
                        tSite.locale,
                      )}
                    >
                      <ProductPreviewMedia
                        product="starter-free"
                        sizes="(min-width: 1024px) 720px, 90vw"
                        className="rounded-none border-0"
                      />
                    </ProductDeviceFrame>
                    <figcaption>
                      {tSite(PRODUCT_PREVIEW_MEDIA["starter-free"].caption)}
                    </figcaption>
                  </figure>
                </div>
                <div className={styles.starterDetails}>
                  <StarterScope />
                  <div className={styles.starterResources}>
                    <ResourceLink href="/docs/starter/installation">
                      {tSite("Install Starter Free")}
                    </ResourceLink>
                    <ResourceLink href="/docs/starter/upgrade">
                      {tSite("Compare the upgrade scope")}
                    </ResourceLink>
                  </div>
                </div>
              </article>
              <article
                aria-labelledby="home-pro-title"
                className={cn(styles.starterCard, styles.proCard)}
              >
                <div className={styles.starterStory}>
                  <div className={styles.starterSummary}>
                    <div className={styles.starterEyebrow}>
                      <Server
                        className="size-5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <Badge variant="outline" size="sm">
                        {tSite("Commercial foundation")}
                      </Badge>
                    </div>
                    <h3 id="home-pro-title">{tSite(starterPro.name)}</h3>
                    <p className={styles.starterDescription}>
                      {tSite(
                        "Accounts, team workspaces, Stripe billing and projects with assigned tasks and discussions. Start with a validated ZIP, product configuration and a documented path to operations.",
                      )}
                    </p>
                    <p className={styles.starterPrice}>
                      <strong>{tSite(starterPro.priceLabel)}</strong>
                      <span>{tSite("One-time payment")}</span>
                    </p>
                    <BuyStarterProButton
                      label={tSite("Buy Starter Pro — {value0}", {
                        value0: starterPro.priceLabel,
                      })}
                      className={styles.starterAction}
                    />
                  </div>
                  <figure className={styles.starterMedia}>
                    <ProductDeviceFrame
                      device="browser"
                      appearance="safari"
                      label={getProductPreviewAddress(
                        starterPro.href,
                        tSite.locale,
                      )}
                    >
                      <ProductPreviewMedia
                        product="starter-pro"
                        sizes="(min-width: 1024px) 720px, 90vw"
                        className="rounded-none border-0"
                      />
                    </ProductDeviceFrame>
                    <figcaption>
                      {tSite(PRODUCT_PREVIEW_MEDIA["starter-pro"].caption)}
                    </figcaption>
                  </figure>
                </div>
                <div className={styles.starterDetails}>
                  <StarterScope pro />
                  <div className={styles.starterResources}>
                    <ResourceLink href="/starters/pro#product-tour">
                      {tSite("Watch the product tour")}
                    </ResourceLink>
                    <ResourceLink href="/docs/starter-pro/what-is-included">
                      {tSite("Review what is included")}
                    </ResourceLink>
                    <ResourceLink href="/docs/starter-pro/getting-started">
                      {tSite("Read the setup requirements")}
                    </ResourceLink>
                    <ResourceLink href="/docs/starter-pro/delivery">
                      {tSite("Understand purchase and delivery")}
                    </ResourceLink>
                    <ResourceLink href="/pricing">
                      {tSite("Compare product pricing")}
                    </ResourceLink>
                  </div>
                </div>
              </article>
            </div>
            <section
              aria-labelledby="home-source-docs-title"
              className="mt-12 space-y-6 sm:mt-16"
            >
              <div className="max-w-2xl">
                <h3
                  id="home-source-docs-title"
                  className="text-xl font-semibold tracking-subheading sm:text-2xl"
                >
                  {tSite("Choose your Starter Pro documentation.")}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {tSite(
                    "Review the source, setup requirements and shared backend before choosing Web, native Mobile or Fullstack.",
                  )}
                </p>
              </div>
              <StarterSourceDocs headingLevel={4} />
            </section>
            <aside
              aria-labelledby="home-implementation-heading"
              className={styles.implementation}
            >
              <div className={styles.implementationHeader}>
                <div className={styles.implementationCopy}>
                  <p className={styles.implementationEyebrow}>
                    {tSite("PyColors Services")}
                  </p>
                  <h3 id="home-implementation-heading">
                    {tSite("Custom software, built around your business.")}
                  </h3>
                  <p className={styles.implementationDescription}>
                    {tSite(
                      "Client portals, internal tools, document workflows and SaaS applications. Define your project with PyColors through a written proposal, or start with the focused engagements below.",
                    )}
                  </p>
                  <Link href="/services" className={linkClass}>
                    {tSite("Explore our services")}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <ol
                  aria-label={tSite("Implementation process")}
                  className={styles.implementationProcess}
                >
                  {["Scope", "Implementation", "Handover"].map(
                    (step, index) => (
                      <li key={step}>
                        <span aria-hidden="true">0{tSite(index + 1)}</span>
                        {tSite(step)}
                      </li>
                    ),
                  )}
                </ol>
              </div>
              <details open className={styles.implementationDetails}>
                <summary>
                  <span>{tSite("Explore implementation services")}</span>
                  <Plus aria-hidden="true" className="size-5 shrink-0" />
                </summary>
                <div className={styles.implementationServices}>
                  {Object.values(STARTER_PRO_SERVICES).map((service, index) => (
                    <section
                      key={service.id}
                      data-service={service.id}
                      aria-labelledby={`home-service-${service.id}`}
                      className={styles.implementationService}
                    >
                      <div className={styles.implementationServiceHeading}>
                        <h4 id={`home-service-${service.id}`}>
                          {tSite(service.title)}
                        </h4>
                        <span aria-hidden="true">0{tSite(index + 1)}</span>
                      </div>
                      <p className={styles.implementationPrice}>
                        {tSite(service.priceLabel)}
                      </p>
                      <p className={styles.implementationServiceDescription}>
                        {tSite(service.description)}
                      </p>
                      <ul
                        aria-label={tSite("{value0} includes", {
                          value0: service.title,
                        })}
                        className={styles.implementationHighlights}
                      >
                        {service.highlights.map((highlight) => (
                          <li key={highlight}>
                            <Check aria-hidden="true" />
                            <span>{tSite(highlight)}</span>
                          </li>
                        ))}
                      </ul>
                      <dl className={styles.implementationDeliverable}>
                        <dt>{tSite("You receive")}</dt>
                        <dd>{tSite(service.deliverable)}</dd>
                      </dl>
                      <Link href={service.example.href} className={linkClass}>
                        {tSite("View example delivery")}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                      <div className={styles.implementationAction}>
                        <MarketingLinkButton className="w-full">
                          <Link href={service.href}>
                            {tSite(service.action)}
                          </Link>
                        </MarketingLinkButton>
                      </div>
                    </section>
                  ))}
                </div>
              </details>
              <div className={styles.implementationFooter}>
                <p className={styles.implementationScope}>
                  {tSite(
                    "Starting service fees. Source licence and provider costs are separate. The quote defines your scope, acceptance checks and included follow-up.",
                  )}
                </p>
                <Link
                  href="/docs/starter-pro/implementation-support"
                  className={styles.implementationScopeLink}
                >
                  {tSite("Review scope & support")}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </MarketingSectionShell>

          <ProductStudioReference />

          <MarketingSectionShell
            spacing="default"
            width="full"
            aria-labelledby="home-theme-builder-heading"
            data-signature-band
            className={cn(styles.section, styles.themeChapter, framed.band)}
          >
            <div className={styles.themeTeaser}>
              <div className={styles.themeContent}>
                <MarketingSectionHeader
                  titleId="home-theme-builder-heading"
                  eyebrow={tSite("Theme Builder")}
                  title={tSite("Your brand. Your interface.")}
                  description={tSite(
                    "Build light and dark themes from your brand color. Preview components and export the CSS tokens.",
                  )}
                  align="left"
                  className={cn(sectionHeaderClass, styles.themeHeading)}
                />
                <ul
                  className={styles.themeCapabilities}
                  aria-label={tSite("Theme Builder capabilities")}
                >
                  <li>{tSite("Color system")}</li>
                  <li>{tSite("Typography")}</li>
                  <li>{tSite("CSS export")}</li>
                </ul>
                <div className={styles.themeAction}>
                  <MarketingLinkButton className={styles.primaryAction}>
                    <Link href="/tools/theme-builder">
                      {tSite("Open Theme Builder")}
                    </Link>
                  </MarketingLinkButton>
                  <p>{tSite("Free · No account needed")}</p>
                </div>
              </div>
              <div className={styles.themeVisual}>
                <HomeProductCapture
                  product="theme-builder"
                  sizes="(min-width: 1024px) 650px, 90vw"
                />
              </div>
            </div>
          </MarketingSectionShell>

          <MarketingSectionShell
            spacing="default"
            width="full"
            aria-labelledby="home-trust-heading"
            className={cn(
              styles.section,
              styles.trust,
              framed.band,
              framed.trust,
            )}
          >
            <MarketingSectionHeader
              titleId="home-trust-heading"
              eyebrow={tSite("Engineering and trust")}
              title={tSite("Inspect the project before you commit.")}
              description={tSite(
                "Check maintenance, source, commercial terms and support alongside the product scope.",
              )}
              align="left"
              className={cn(sectionHeaderClass, "mb-4")}
            />
            <div className={styles.buyingProof}>
              {buyingProof.map(({ icon: Icon, ...proof }) => (
                <article key={proof.href}>
                  <Icon
                    aria-hidden="true"
                    className="size-7"
                    strokeWidth={1.4}
                  />
                  <h3>{tSite(proof.title)}</h3>
                  <p>{tSite(proof.description)}</p>
                  <Link href={proof.href} className={linkClass}>
                    {tSite(proof.action)}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
            <ul className={styles.trustLinks}>
              {trustLinks.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      linkClass,
                      "text-muted-foreground decoration-transparent transition-colors hover:text-foreground hover:decoration-current",
                    )}
                  >
                    {tSite(label)}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </MarketingSectionShell>

          <MarketingSectionShell
            spacing="compact"
            width="full"
            aria-labelledby="home-next-heading"
            className={cn(framed.band, framed.final)}
          >
            <div className={frame.finalCta}>
              <div className={frame.finalPrimary}>
                <h2 id="home-next-heading" className={frame.sectionTitleLeft}>
                  {tSite("Choose the foundation for your next step.")}
                </h2>
                <div className={frame.heroActions}>
                  <MarketingLinkButton>
                    <a href="#start-with-pycolors">
                      {tSite("Choose your starting point")}
                    </a>
                  </MarketingLinkButton>
                  <MarketingLinkButton
                    variant="outline"
                    className="motion-reduce:transition-none"
                  >
                    <Link href="/starters/pro">
                      {tSite("View Starter Pro")}
                    </Link>
                  </MarketingLinkButton>
                </div>
              </div>
              <div className={frame.finalSecondary}>
                <p className={frame.leadText}>
                  {tSite(
                    "Start with the layer that fits your current project. If infrastructure is the blocker, review Starter Pro’s scope and setup.",
                  )}
                </p>
              </div>
            </div>
          </MarketingSectionShell>
        </main>
      </Container>
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/", locale);
}
