import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { localizedAlternates } from "@/lib/i18n/routes";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SaasProductShowcase } from "@/components/marketing/saas-product-showcase";
import {
  ArrowRight,
  ArrowUpRight,
  Columns3,
  Layers3,
  Package,
  PanelsTopLeft,
} from "lucide-react";
import { cn } from "@pycolors/ui";
import { ProductDeviceFrame } from "@/components/marketing/product-device-frame";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/container";
import Image from "next/image";
import { HomeBentoSpotlight } from "@/components/marketing/home-bento-spotlight";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { BuyStarterProButton } from "@/components/pricing/buy-starter-pro-button";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { STARTER_PRO_MOBILE_PREVIEW as mobile } from "@/lib/products/starter-pro-mobile-preview";
import { STARTER_PRO_SERVICES } from "@/lib/products/starter-pro-services";
import { UI_VERSION } from "@/lib/version";
import { PycolorsMark } from "@/components/brand/pycolors-mark";
import { HomeMosaic } from "@/components/marketing/home-mosaic";
import { uiComponentCount } from "@/lib/docs/ui-component-groups";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import { generateBreadcrumbJsonLd } from "@/lib/seo/breadcrumb";
import styles from "@/components/marketing/home.module.css";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "./home-framed.module.css";
import { SITE_TITLE, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/seo/website";
import {
  getProductPreviewAddress,
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "@/lib/products/product-preview-media";
import { HomeAnnouncement } from "@/components/marketing/home-announcement";
import { GraphiteTitle } from "@/components/marketing/graphite-title";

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

const starterPro = PRODUCT_DISPLAY["starter-pro"];
const starterDemo = "https://starter-demo.pycolors.io";

const libraryInventory = [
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
] as const;

const catalogueLinks = [
  { label: "Components", href: "/ui/components" },
  { label: "Blocks", href: "/blocks" },
  { label: "Examples", href: "/ui/examples" },
  { label: "Templates", href: "/templates" },
] as const;

/** A quiet text link with a trailing arrow, used in showcase side columns. */
function ArrowLink({
  href,
  children,
  external = false,
}: Readonly<{ href: string; children: string; external?: boolean }>) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <Link href={href} prefetch={false} className={framed.textLink}>
      {children}
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
    </Link>
  );
}

/** The candidate PyColors mark, lit like a stage light. Decorative only. */
function HomeHeroMark() {
  return (
    <div className={framed.heroMark} aria-hidden="true">
      <span className={framed.heroHalo} />
      <span className={framed.heroGlow} />
      <PycolorsMark animated className={framed.heroSymbol} />
    </div>
  );
}

function HomeProductPreview() {
  const tSite = useCopy();
  return (
    <figure id="home-preview-web" className={framed.preview}>
      <div className={framed.previewBar}>
        <span>
          <PanelsTopLeft size={15} aria-hidden="true" />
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
        sizes="(min-width: 1440px) 900px, (min-width: 1024px) 62vw, 92vw"
        priority
      />
      <figcaption className="sr-only">
        {tSite(
          "Starter Pro Web on desktop and phone. Both dashboards show the same sample workspace.",
        )}
      </figcaption>
    </figure>
  );
}

type WindowCapture = Readonly<{
  light: string;
  dark: string;
  width: number;
  height: number;
  alt: string;
  href: string;
}>;

/** Repository captures at their intrinsic size, so the window never crops them. */
function windowCaptures(locale: string) {
  const free = PRODUCT_PREVIEW_MEDIA["starter-free"];
  return {
    "starter-free": {
      light: free.light,
      dark: free.dark,
      width: 1600,
      height: 1000,
      alt: free.alt,
      href: "/starters/free",
    },
    "theme-builder": {
      light: `/images/marketing/product-captures/theme-builder-${locale}-light.webp`,
      dark: `/images/marketing/product-captures/theme-builder-${locale}-dark.webp`,
      width: 1200,
      height: 1022,
      alt: "Partner program",
      href: "/tools/theme-builder",
    },
    fullstack: {
      light: WEB_PROJECT_CAPTURE,
      dark: WEB_PROJECT_CAPTURE,
      width: 2880,
      height: 2000,
      alt: "Web project workspace",
      href: mobile.bundle.href,
    },
  } satisfies Record<string, WindowCapture>;
}

/** A sharp capture shown whole inside a Safari-style window, in both themes. */
function HomeWindow({
  product,
  sizes,
  priority = false,
}: Readonly<{
  product: keyof ReturnType<typeof windowCaptures>;
  sizes: string;
  priority?: boolean;
}>) {
  const tSite = useCopy();
  const capture = windowCaptures(tSite.locale)[product];
  const image = {
    alt: "",
    width: capture.width,
    height: capture.height,
    sizes,
    quality: 90,
  };
  return (
    <div
      role="img"
      aria-label={tSite(capture.alt)}
      data-home-capture={product}
      className={framed.window}
    >
      <ProductDeviceFrame
        device="browser"
        appearance="safari"
        label={getProductPreviewAddress(capture.href, tSite.locale)}
      >
        <Image
          {...image}
          src={capture.light}
          priority={priority}
          className="block h-auto w-full dark:hidden"
        />
        <Image
          {...image}
          src={capture.dark}
          className="hidden h-auto w-full dark:block"
        />
      </ProductDeviceFrame>
    </div>
  );
}

/** One showcase: a two-line title, one product visual and a narrow side column. */
function Showcase({
  id,
  titleId,
  title,
  reverse = false,
  visual,
  children,
  as: Element = "section",
}: Readonly<{
  id: string;
  titleId: string;
  title: string;
  reverse?: boolean;
  visual: ReactNode;
  children: ReactNode;
  as?: "section" | "aside";
}>) {
  return (
    <Element
      id={id}
      aria-labelledby={titleId}
      data-showcase={reverse ? "reverse" : undefined}
      className={cn(
        Element === "section" && "marketing-section",
        framed.showcase,
      )}
    >
      <h2 id={titleId} className={framed.showcaseTitle}>
        {title}
      </h2>
      <div className={framed.showcaseVisual}>{visual}</div>
      <div className={framed.showcaseAside}>{children}</div>
    </Element>
  );
}

function Features({
  items,
  label,
}: Readonly<{ items: readonly string[]; label?: string }>) {
  const tSite = useCopy();
  return (
    <div className={framed.featureBlock}>
      <p className={framed.featuresLabel}>{tSite("Features")}</p>
      <ul className={framed.features} aria-label={label}>
        {items.map((item) => (
          <li key={item}>{tSite(item)}</li>
        ))}
      </ul>
    </div>
  );
}

/** Small product sketches with a looping micro-animation. Decorative only. */
function BentoSketch({
  kind,
}: Readonly<{ kind: "dashboard" | "checklist" | "board" }>) {
  if (kind === "dashboard")
    return (
      <span className={framed.sketch} data-sketch="dashboard">
        <span className={framed.sketchSidebar}>
          {[0, 1, 2, 3, 4].map((row) => (
            <span key={row} />
          ))}
        </span>
        <span className={framed.sketchMain}>
          <span className={framed.sketchStats}>
            {[0, 1, 2].map((stat) => (
              <span key={stat} />
            ))}
          </span>
          <span className={framed.sketchChart}>
            {[46, 62, 38, 74, 58, 88, 66].map((height, bar) => (
              <span
                key={bar}
                style={{
                  height: `${height}%`,
                  animationDelay: `${bar * 90}ms`,
                }}
              />
            ))}
          </span>
        </span>
      </span>
    );
  if (kind === "checklist")
    return (
      <span className={framed.sketch} data-sketch="checklist">
        <span className={framed.sketchProgress}>
          <span />
        </span>
        {[0, 1, 2, 3].map((step) => (
          <span key={step} className={framed.sketchStep}>
            <span
              className={framed.sketchTick}
              style={{ animationDelay: `${step * 0.9}s` }}
            />
            <span className={framed.sketchLine} />
          </span>
        ))}
      </span>
    );
  return (
    <span className={framed.sketch} data-sketch="board">
      {[3, 2, 2].map((cards, column) => (
        <span key={column} className={framed.sketchColumn}>
          <span className={framed.sketchHeading} />
          {Array.from({ length: cards }, (_, card) => (
            <span key={card} className={framed.sketchCard} />
          ))}
          {column === 0 && <span className={framed.sketchMoving} />}
        </span>
      ))}
    </span>
  );
}

export default function HomePage() {
  const tSite = useCopy();

  const breadcrumb = generateBreadcrumbJsonLd([{ label: "Home", href: "/" }]);

  const shipped = [
    {
      href: "/starters/pro",
      title: tSite(starterPro.name),
      line: tSite("Commercial SaaS foundation"),
      sketch: "dashboard",
    },
    {
      href: "/blocks",
      title: tSite("Blocks"),
      line: tSite("Public, copyable sections"),
      sketch: "checklist",
    },
    {
      href: "/ui-pro/projects",
      title: tSite("PyColors UI Pro · Projects"),
      line: tSite("Explore the Projects pack in private preview."),
      sketch: "board",
    },
  ] as const;

  return (
    <>
      <JsonLd id="home-breadcrumb" data={breadcrumb} />
      <Container className={cn(styles.page, frame.page, frame.wide, "pb-8")}>
        <main
          id="content"
          tabIndex={-1}
          className={cn(frame.frame, framed.main, "w-full min-w-0")}
        >
          <div className={framed.opening} data-home-hero>
            <section aria-labelledby="home-hero-title" className={framed.hero}>
              <div className={framed.heroCopy}>
                <h1 id="home-hero-title" className={framed.heroTitle}>
                  <span
                    className={framed.titleSignature}
                    data-home-heading="signature"
                  >
                    <GraphiteTitle phrase={tSite("SaaS")}>
                      {tSite(SITE_TAGLINE)}
                    </GraphiteTitle>
                  </span>
                  <span className={framed.titleMono} data-home-heading="mono">
                    {tSite("Build your next SaaS,")}{" "}
                    <span>{tSite("one screen at a time.")}</span>
                  </span>
                </h1>
                <div className={framed.pills}>
                  <MarketingLinkButton>
                    <a href="#start-with-pycolors">
                      {tSite("Choose your starting point")}
                    </a>
                  </MarketingLinkButton>
                  <MarketingLinkButton
                    variant="outline"
                    className={framed.pillOutline}
                  >
                    <Link href="/starters/free">
                      {tSite("Explore Starter Free")}
                    </Link>
                  </MarketingLinkButton>
                </div>
              </div>
              <HomeHeroMark />
              <ul className={framed.heroLines}>
                {[
                  "Public UI foundation",
                  "Source you can inspect",
                  "Free starting point",
                ].map((label) => (
                  <li key={label}>{tSite(label)}</li>
                ))}
              </ul>
            </section>

            <div className={framed.strip}>
              <Link
                href="/ui"
                prefetch={false}
                className={cn(framed.stripItem, framed.stripPackage)}
              >
                <Package size={16} aria-hidden="true" />
                <code>@pycolors/ui</code> <span>v{UI_VERSION}</span>
              </Link>
              <nav
                className={framed.stripGroup}
                aria-label={tSite("Browse the library")}
              >
                {libraryInventory.map(
                  ({ href, count, label, accent, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      prefetch={false}
                      data-mono-accent={accent}
                      data-mono-product-link
                      className={framed.stripItem}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <strong>{count}</strong> <span>{tSite(label)}</span>
                    </Link>
                  ),
                )}
              </nav>
              <nav className={framed.stripGroup} aria-label={tSite("Catalog")}>
                {catalogueLinks.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    className={framed.stripItem}
                  >
                    <span>{tSite(label)}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <HomeMosaic />

          <Showcase
            id="infrastructure"
            titleId="home-production-heading"
            title={tSite("Choose the infrastructure your project needs.")}
            visual={<HomeProductPreview />}
          >
            <article aria-labelledby="home-pro-title" className={framed.story}>
              <div className={framed.statement}>
                <h3 id="home-pro-title">{tSite(starterPro.name)}</h3>{" "}
                <p>
                  {tSite(
                    "Start with auth, billing, database and email. Configure and validate for production.",
                  )}
                </p>
              </div>
              <Features
                items={[
                  "FR/EN, Customize & real workspace data",
                  "Accounts, billing, projects & team workflows",
                  "Validated ZIP, guides & operational checks",
                ]}
              />
              <div className={framed.buy}>
                <p className={framed.price}>
                  <strong>{tSite(starterPro.priceLabel)}</strong>
                  <span>{tSite("One-time payment")}</span>
                </p>
                <BuyStarterProButton
                  label={tSite("Buy Starter Pro — {value0}", {
                    value0: starterPro.priceLabel,
                  })}
                  className={framed.pillButton}
                />
              </div>
              <ArrowLink href="/starters/pro#product-tour">
                {tSite("Watch the product tour")}
              </ArrowLink>
            </article>
          </Showcase>

          <Showcase
            id="starter-free"
            titleId="home-free-heading"
            title={tSite("Explore the application experience.")}
            reverse
            visual={
              <HomeWindow
                product="starter-free"
                sizes="(min-width: 1440px) 900px, (min-width: 1024px) 62vw, 92vw"
              />
            }
          >
            <article aria-labelledby="home-free-title" className={framed.story}>
              <div className={framed.statement}>
                <h3 id="home-free-title">{tSite("PyColors Starter Free")}</h3>{" "}
                <p>
                  {tSite(
                    "Run the SaaS frontend with mocked auth, payments and data.",
                  )}
                </p>
              </div>
              <Features
                items={[
                  "Runnable frontend",
                  "Mock authentication, payments & data",
                  "Explore, customize, connect",
                ]}
              />
              <ArrowLink href={starterDemo} external>
                {tSite("Open the Starter Free demo")}
              </ArrowLink>
            </article>
          </Showcase>

          <Showcase
            id="starter-pro-mobile"
            titleId="home-mobile-heading"
            title={tSite("Your next application. Web, Mobile, or both.")}
            visual={
              <div className={framed.pair}>
                <HomeWindow
                  product="fullstack"
                  sizes="(min-width: 1440px) 780px, (min-width: 1024px) 54vw, 80vw"
                />
                <div className={framed.phone}>
                  <Image
                    src={MOBILE_WELCOME_CAPTURE}
                    alt={tSite(
                      "Starter Pro Mobile welcome screen on the iOS simulator",
                    )}
                    width={750}
                    height={1631}
                    sizes="(min-width: 1024px) 200px, 30vw"
                    quality={90}
                    className="block h-auto w-full"
                  />
                </div>
              </div>
            }
          >
            <p className={framed.statement}>
              <strong>{tSite("Starter Pro source licences")}</strong>{" "}
              {tSite(
                "Choose native iOS and Android source with its backend, or bring Web and Mobile together around the same accounts and data.",
              )}
            </p>
            <Features
              items={[
                mobile.name,
                mobile.bundle.name,
                "Compatible backend included",
                "Same accounts and data",
                "Setup guides included",
              ]}
            />
            <ArrowLink href="/pricing#source-licences">
              {tSite("Compare source licences")}
            </ArrowLink>
          </Showcase>

          <Showcase
            id="theme-builder"
            titleId="home-theme-builder-heading"
            title={tSite("Your brand. Your interface.")}
            reverse
            visual={
              <HomeWindow
                product="theme-builder"
                sizes="(min-width: 1440px) 900px, (min-width: 1024px) 62vw, 92vw"
              />
            }
          >
            <p className={framed.statement}>
              <strong>{tSite("Theme Builder")}</strong>{" "}
              {tSite(
                "Build light and dark themes from your brand color. Preview components and export the CSS tokens.",
              )}
            </p>
            <Features
              items={["Color system", "Typography", "CSS export"]}
              label={tSite("Theme Builder capabilities")}
            />
            <p className={framed.inlineAction}>
              <ArrowLink href="/tools/theme-builder">
                {tSite("Open Theme Builder")}
              </ArrowLink>
              <span>{tSite("Free · No account needed")}</span>
            </p>
          </Showcase>

          <Showcase
            as="aside"
            id="services"
            titleId="home-implementation-heading"
            title={tSite("Custom software, built around your business.")}
            visual={
              <ol
                aria-label={tSite("Implementation process")}
                className={framed.process}
              >
                {["Scope", "Implementation", "Handover"].map((step, index) => (
                  <li key={step}>
                    <span aria-hidden="true">0{tSite(index + 1)}</span>
                    {tSite(step)}
                  </li>
                ))}
              </ol>
            }
          >
            <p className={framed.statement}>
              <strong>{tSite("PyColors Services")}</strong>{" "}
              {tSite(
                "Client portals, internal tools, document workflows and SaaS applications. Define your project with PyColors through a written proposal, or start with the focused engagements below.",
              )}
            </p>
            <Features
              items={Object.values(STARTER_PRO_SERVICES).map(
                (service) => service.title,
              )}
            />
            <ArrowLink href="/services">
              {tSite("Explore our services")}
            </ArrowLink>
          </Showcase>

          <section
            id="start-with-pycolors"
            aria-labelledby="home-start-heading"
            className={cn("marketing-section", framed.shipped)}
          >
            <div className={framed.shippedHeader}>
              <h2 id="home-start-heading" className={framed.showcaseTitle}>
                {tSite("Start with what your project needs now.")}
              </h2>
              <HomeAnnouncement />
            </div>
            <ul className={framed.bento}>
              {shipped.map(({ href, title, line, sketch }) => (
                <li key={href} data-home-product className={framed.bentoCell}>
                  <Link href={href} prefetch={false}>
                    <span className={framed.bentoVisual} aria-hidden="true">
                      <span className={framed.bentoWindow}>
                        <ProductDeviceFrame
                          device="browser"
                          appearance="safari"
                          label={getProductPreviewAddress(href, tSite.locale)}
                        >
                          <BentoSketch kind={sketch} />
                        </ProductDeviceFrame>
                      </span>
                    </span>
                    <span className={framed.bentoText}>
                      <strong>{title}</strong> <span>{line}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <HomeBentoSpotlight />
          </section>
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
