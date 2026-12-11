import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  Briefcase,
  ChevronDown,
  Code2,
  Component,
  GitBranch,
  Globe,
  History,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  Map,
  Palette,
  Scale,
  ShieldCheck,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { KITEBASE } from "@/lib/products/kitebase";

import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import styles from "@/components/marketing/open-source.module.css";

const description =
  "Explore the code behind PyColors: open-source UI components, semantic tokens, TypeScript and ESLint tooling, Starter Free and the public website.";

const metadata: Metadata = {
  title: "Open-Source SaaS UI & Developer Tools",
  description,
  alternates: { canonical: "/open-source" },
  openGraph: {
    title: "Open-Source SaaS UI & Developer Tools — PyColors",
    description,
    url: "/open-source",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Open-Source SaaS UI & Developer Tools — PyColors",
    description,
    images: ["/seo/twitter-main.png"],
  },
};

type Repository = {
  name: string;
  slug: string;
  description: string;
  category: string;
  icon: LucideIcon;
  detail: string;
  guide?: { href: string; label: string };
};

const repositories: Repository[] = [
  {
    name: "PyColors UI",
    slug: "pycolors-ui",
    category: "UI components",
    icon: Component,
    description:
      "React components built on Radix primitives and semantic tokens. Inspect the source, examples and interaction patterns before adding them to your app.",
    detail: "React · Radix · TypeScript",
    guide: { href: "/docs/ui", label: "Read the UI docs" },
  },
  {
    name: "PyColors Tokens",
    slug: "pycolors-tokens",
    category: "Design tokens",
    icon: Palette,
    description:
      "Semantic CSS variables for color, radius and surface styles. Keep light and dark themes consistent across your components and product screens.",
    detail: "CSS variables · Light & dark themes",
    guide: { href: "/docs/design-system/tokens", label: "Explore the tokens" },
  },
  {
    name: "ESLint config",
    slug: "pycolors-eslint-config",
    category: "Code quality",
    icon: ListChecks,
    description:
      "Shared ESLint configurations for Next.js, React and TypeScript projects.",
    detail: "Next.js · React · TypeScript",
  },
  {
    name: "TypeScript config",
    slug: "pycolors-typescript-config",
    category: "Type checking",
    icon: Braces,
    description:
      "Strict TypeScript presets for applications and React libraries, with consistent compiler defaults.",
    detail: "Shared tsconfig presets",
  },
  {
    name: "Starter Free",
    slug: "pycolors-starter-free",
    category: "Frontend demo",
    icon: LayoutDashboard,
    description:
      "Dashboard, auth screens, settings and billing UI. Auth, billing and product data are mocked; connect your own backend when you are ready.",
    detail: "Next.js · PyColors UI",
    guide: { href: "/starters/free", label: "Explore Starter Free" },
  },
  {
    name: "PyColors website",
    slug: "pycolors-marketing",
    category: "Marketing & docs",
    icon: Globe,
    description:
      "The public mirror of this website. Explore the product pages, documentation and content structure built with Next.js and Fumadocs.",
    detail: "Next.js · Fumadocs",
    guide: { href: "/about", label: "About PyColors" },
  },
  // Listed once the standalone repository contains the template source.
  ...(KITEBASE.sourcePublished
    ? [
        {
          name: "Kitebase",
          slug: "kitebase-landing",
          category: "Free template",
          icon: LayoutTemplate,
          description:
            "A landing page for developer tools and API platforms, with pricing and changelog pages. Replace the sample product with your own.",
          detail: "Next.js · PyColors UI",
          guide: { href: KITEBASE.href, label: "Explore Kitebase" },
        },
      ]
    : []),
];

const publishedPackages = [
  "@pycolors/ui",
  "@pycolors/tokens",
  "@pycolors/eslint-config",
  "@pycolors/typescript-config",
] as const;

const overviewStats = [
  { label: "Public repositories", value: String(repositories.length) },
  { label: "Published packages", value: String(publishedPackages.length) },
  { label: "License", value: "MIT" },
  { label: "Themes", value: "Light & dark" },
] as const;

const principles = [
  {
    title: "Inspectable source",
    description:
      "Read every component, token and configuration before it becomes part of your product.",
  },
  {
    title: "Accessible by default",
    description:
      "Components build on Radix primitives with keyboard support and semantic markup.",
  },
  {
    title: "Consistent themes",
    description:
      "Semantic CSS variables keep light and dark themes aligned across your screens.",
  },
] as const;

const startingPoints = [
  {
    title: "Add UI to an existing app.",
    description:
      "Install the components, connect the styles and render your first interface.",
    href: "/docs/ui/installation",
    label: "Install PyColors UI",
  },
  {
    title: "Start with a complete interface.",
    description:
      "Run Starter Free locally and explore the screens with demo data.",
    href: "/docs/starter",
    label: "Set up Starter Free",
  },
  {
    title: "Make the theme your own.",
    description:
      "Explore colors, preview components and export the tokens for your project.",
    href: "/tools/theme-builder",
    label: "Open Theme Builder",
  },
  {
    title: "Keep your conventions aligned.",
    description:
      "Extend the shared ESLint and TypeScript presets instead of maintaining your own.",
    href: "https://github.com/pycolors-io/pycolors-typescript-config",
    label: "View the presets",
    external: true,
  },
] as const;

const offerPillars = [
  {
    id: "open-foundation-heading",
    icon: GitBranch,
    label: "Open source",
    title: "Inspect, adopt and adapt.",
    description:
      "UI components, tokens, developer tooling, Starter Free and the free Kitebase template. Use the source under each repository’s license and connect your own application services.",
    links: [
      { href: "/ui", label: "Explore PyColors UI" },
      { href: KITEBASE.href, label: "Kitebase template" },
    ],
  },
  {
    id: "commercial-products-heading",
    icon: Briefcase,
    label: "Commercial products",
    title: "Start with more already connected.",
    description:
      "Starter Pro provides the SaaS foundation for auth, billing and protected routes. NA-AI Landing provides a dedicated landing page template. Configure, customize and validate before launch.",
    links: [
      { href: "/starters/pro", label: "Starter Pro" },
      { href: "/templates/na-ai-landing", label: "NA-AI Landing" },
    ],
  },
  {
    id: "licensing-heading",
    icon: Scale,
    label: "Licensing",
    title: "Clear boundaries.",
    description:
      "Public repositories are governed by their repository licenses. Premium products, commercial access, private releases, and brand assets remain subject to separate commercial terms.",
    links: [
      { href: "/license", label: "License overview" },
      { href: "/pricing", label: "Compare the products" },
    ],
  },
] as const;

const faqs = [
  {
    question: "Which PyColors repositories are public?",
    answer:
      "PyColors UI, PyColors Tokens, the shared ESLint and TypeScript configurations, Starter Free, the Kitebase template and the PyColors website are public repositories in the pycolors-io organization.",
  },
  {
    question: "Under which license is the code published?",
    answer:
      "The public repositories listed on this page use the MIT license. Check the LICENSE file in each repository for the exact terms.",
  },
  {
    question: "Where is the code developed?",
    answer:
      "Development happens in the PyColors monorepo. The public repositories are synchronized from it.",
  },
  {
    question: "How do I install PyColors UI?",
    answer:
      "Add @pycolors/ui and @pycolors/tokens to your project, then follow the installation guide to connect the styles.",
  },
  {
    question: "Is Starter Free connected to a real backend?",
    answer:
      "No. Auth, billing and product data are mocked so you can explore the screens. Connect your own backend when you are ready.",
  },
  {
    question: "What does Starter Pro add?",
    answer:
      "Starter Pro is a commercial product with auth, billing and protected routes already connected. It is subject to separate commercial terms.",
  },
  {
    question: "How can I contribute?",
    answer: "Check each repository’s README for its contribution guidance.",
  },
] as const;

function RepositoryCell({ repository }: Readonly<{ repository: Repository }>) {
  const tSite = useCopy();
  const Icon = repository.icon;

  return (
    <article
      aria-labelledby={`repo-${repository.slug}`}
      className={styles.repoCell}
    >
      <p className={frame.cellLabel}>
        <Icon className="size-3.5" aria-hidden="true" />
        {tSite(repository.category)}
      </p>
      <h3 id={`repo-${repository.slug}`} className={styles.repoName}>
        {tSite(repository.name)}
      </h3>
      <p className={styles.repoSlug}>{repository.slug}</p>
      <p className={frame.cellText}>{tSite(repository.description)}</p>
      <p className={styles.repoDetail}>{tSite(repository.detail)}</p>
      <div className={frame.linkRow}>
        {repository.guide ? (
          <Link href={repository.guide.href} className={frame.textLink}>
            {tSite(repository.guide.label)}
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
        ) : null}
        <a
          href={`https://github.com/pycolors-io/${repository.slug}`}
          target="_blank"
          rel="noreferrer noopener"
          className={frame.textLink}
          aria-label={tSite("View {value0} on GitHub (opens in a new tab)", {
            value0: repository.slug,
          })}
        >
          {tSite("View source")}
          <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function FoundationsOverview() {
  const tSite = useCopy();

  return (
    <figure className={styles.console} aria-labelledby="overview-caption">
      <figcaption id="overview-caption" className="sr-only">
        {tSite(
          "Overview of the public PyColors repositories and published packages.",
        )}
      </figcaption>
      <div className={styles.consoleBar} aria-hidden="true">
        <span className={styles.consoleChip}>
          <GitBranch className="size-3.5" />
          pycolors-io
          <ChevronDown className="size-3" />
        </span>
        <span className={styles.consoleChip}>{tSite("Overview")}</span>
      </div>
      <div className={styles.consoleBody}>
        <div className={styles.consoleSide}>
          <div className={styles.consoleBadge}>
            <span className={styles.consoleBadgeIcon}>
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <p>{tSite("Open foundations")}</p>
          </div>
          <dl className={styles.consoleFacts}>
            <div>
              <dt>{tSite("Source of truth")}</dt>
              <dd>{tSite("Monorepo")}</dd>
            </div>
            <div>
              <dt>{tSite("Public mirrors")}</dt>
              <dd>{tSite("Synchronized")}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.consoleMain}>
          <dl className={styles.consoleStats}>
            {overviewStats.map(({ label, value }) => (
              <div key={label}>
                <dt>{tSite(label)}</dt>
                <dd>{tSite(value)}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.terminal}>
            <p className={styles.terminalLine}>
              <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
              <code>pnpm add @pycolors/ui @pycolors/tokens</code>
            </p>
            <ul
              className={styles.packageList}
              aria-label={tSite("Published packages")}
            >
              {publishedPackages.map((name) => (
                <li key={name}>
                  <code>{name}</code>
                  <span>MIT</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <ul
        className={styles.consoleTable}
        aria-label={tSite("Public repositories")}
      >
        {repositories.map(({ slug, category, icon: Icon }) => (
          <li key={slug}>
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <code>{slug}</code>
            <span className={styles.consoleCategory}>{tSite(category)}</span>
            <span className={styles.statusPill}>{tSite("Public")}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function ComponentsIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={styles.miniStack}>
        <span className={styles.miniButton}>Button</span>
        <span className={styles.miniInput}>name@company.com</span>
        <span className={styles.miniSwitch}>
          <span />
        </span>
      </div>
    </div>
  );
}

function TokensIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <ul className={styles.swatches}>
        {["--background", "--foreground", "--primary", "--border"].map(
          (token) => (
            <li key={token}>
              <span style={{ background: `var(${token})` }} />
              <code>{token}</code>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

function ToolingIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <pre className={styles.snippet}>
        <code>
          {`{
  "extends":
    "@pycolors/typescript-config/nextjs.json"
}`}
        </code>
      </pre>
    </div>
  );
}

function StarterIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={styles.miniDashboard}>
        <span className={styles.miniSidebar} />
        <span className={styles.miniPanel}>
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}

const capabilities = [
  {
    lead: "PyColors UI.",
    text: "Accessible React components built on Radix primitives and semantic tokens.",
    href: "/docs/ui",
    label: "Read the UI docs",
    Illustration: ComponentsIllustration,
  },
  {
    lead: "Semantic tokens.",
    text: "CSS variables for color, radius and surfaces that keep every theme consistent.",
    href: "/docs/design-system/tokens",
    label: "Explore the tokens",
    Illustration: TokensIllustration,
  },
  {
    lead: "Shared tooling.",
    text: "Strict TypeScript presets and ESLint configurations for Next.js and React projects.",
    href: "#repositories",
    label: "See the repositories",
    Illustration: ToolingIllustration,
  },
  {
    lead: "Starter Free.",
    text: "A runnable frontend demo with dashboard, auth, settings and billing screens.",
    href: "/starters/free",
    label: "Explore Starter Free",
    Illustration: StarterIllustration,
  },
] as const;

export default function OpenSourcePage() {
  const tSite = useCopy();

  return (
    <main id="content" tabIndex={-1} className={frame.page}>
      <Container>
        <div className={`${frame.frame} ${styles.frame}`}>
          <header className={frame.hero}>
            <Breadcrumb
              className={frame.breadcrumb}
              items={[
                { label: "Home", href: "/" },
                { label: "Open source", href: "/open-source" },
              ]}
            />
            <h1 className={frame.heroTitle}>
              {tSite("Read the code. Build with confidence.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "UI components, semantic tokens and tools you can inspect and use. Start with the open foundations behind PyColors, then make them part of your product.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <Link href="#repositories">
                  {tSite("Explore repositories")}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/docs/getting-started">
                  {tSite("Read the documentation")}
                </Link>
              </MarketingLinkButton>
            </div>
          </header>

          <section
            aria-labelledby="open-source-overview"
            className={`${frame.band} ${frame.overview}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <p className={frame.eyebrow}>
              <GitBranch className="size-3.5" aria-hidden="true" />
              {tSite("Open foundations, public by default.")}
            </p>
            <h2 id="open-source-overview" className={frame.sectionTitle}>
              {tSite("Open source designed for real products.")}
            </h2>
            <p className={frame.sectionDescription}>
              {tSite(
                "PyColors components, tokens and tooling are developed in one monorepo and synchronized to public repositories you can inspect, install and adapt.",
              )}
            </p>
            <FoundationsOverview />
            <ul className={frame.principles}>
              {principles.map(({ title, description: text }) => (
                <li key={title}>
                  <h3>{tSite(title)}</h3>
                  <p>{tSite(text)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="open-source-capabilities"
            className={frame.band}
          >
            <h2 id="open-source-capabilities" className="sr-only">
              {tSite("What the open foundations include")}
            </h2>
            <ul className={frame.capabilityGrid}>
              {capabilities.map(({ lead, text, href, label, Illustration }) => (
                <li key={lead} className={frame.capability}>
                  <p className={frame.leadText}>
                    <strong>{tSite(lead)}</strong> {tSite(text)}
                  </p>
                  <Link href={href} className={frame.textLink}>
                    {tSite(label)}
                    <ArrowRight
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                  <Illustration />
                </li>
              ))}
            </ul>
          </section>

          <section
            id="repositories"
            tabIndex={-1}
            aria-labelledby="open-source-repositories"
            className={`${frame.band} ${frame.padded}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <h2
              id="open-source-repositories"
              className={frame.sectionTitleLeft}
            >
              {tSite("The code behind the ecosystem.")}
            </h2>
            <div className={styles.repoGrid}>
              {repositories.map((repository) => (
                <RepositoryCell key={repository.slug} repository={repository} />
              ))}
            </div>
            <p className={frame.note}>
              <GitBranch className="size-4 shrink-0" aria-hidden="true" />
              {tSite(
                "Public repositories are synchronized from the PyColors monorepo. Check each repository’s README for its contribution guidance.",
              )}
            </p>
          </section>

          <section
            id="getting-started"
            tabIndex={-1}
            aria-labelledby="open-source-getting-started"
            className={`${frame.band} ${frame.split}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={frame.splitIntro}>
              <h2 id="open-source-getting-started">
                {tSite("Your product,")}
                <br />
                {tSite("your path.")}
              </h2>
              <p>
                {tSite(
                  "Choose the path that fits what you are building today.",
                )}
              </p>
            </div>
            <ol className={frame.pathList}>
              {startingPoints.map((point) => (
                <li key={point.href}>
                  <p className={frame.leadText}>
                    <strong>{tSite(point.title)}</strong>{" "}
                    {tSite(point.description)}
                  </p>
                  {"external" in point ? (
                    <a
                      href={point.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={frame.textLink}
                    >
                      {tSite(point.label)}
                      <ArrowUpRight
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="sr-only">
                        {tSite("(opens in a new tab)")}
                      </span>
                    </a>
                  ) : (
                    <Link href={point.href} className={frame.textLink}>
                      {tSite(point.label)}
                      <ArrowRight
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="open-source-follow"
            className={`${frame.band} ${frame.ctaBand}`}
          >
            <div>
              <p className={frame.ctaEyebrow}>{tSite("Changelog & roadmap")}</p>
              <h2 id="open-source-follow" className={frame.leadText}>
                <strong>{tSite("Follow the work.")}</strong>{" "}
                {tSite(
                  "Read the release history and explore the roadmap. Shipped changes and future plans each have a place to follow.",
                )}
              </h2>
            </div>
            <div className={frame.ctaActions}>
              <MarketingLinkButton variant="outline">
                <Link href="/changelog">
                  <History className="size-4" aria-hidden="true" />
                  {tSite("View changelog")}
                </Link>
              </MarketingLinkButton>
              <Link href="/roadmap" className={frame.textLink}>
                <Map className="size-4" aria-hidden="true" />
                {tSite("View roadmap")}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section
            id="open-core"
            tabIndex={-1}
            aria-labelledby="open-source-open-core"
            className={`${frame.band} ${frame.padded}`}
          >
            <h2 id="open-source-open-core" className="sr-only">
              {tSite("Open & commercial")}
            </h2>
            <div className={frame.pillars}>
              {offerPillars.map(
                ({
                  id,
                  icon: Icon,
                  label,
                  title,
                  description: text,
                  links,
                }) => (
                  <section key={id} aria-labelledby={id}>
                    <Icon className="size-6" aria-hidden="true" />
                    <p className={frame.cellLabel}>{tSite(label)}</p>
                    <h3 id={id}>{tSite(title)}</h3>
                    <p>{tSite(text)}</p>
                    <div className={frame.linkRow}>
                      {links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={frame.textLink}
                        >
                          {tSite(link.label)}
                          <ArrowRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                  </section>
                ),
              )}
            </div>
          </section>

          <section
            id="faq"
            aria-labelledby="open-source-faq"
            className={`${frame.band} ${frame.faq}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <h2 id="open-source-faq" className={frame.faqTitle}>
              {tSite("PyColors open source FAQs")}
            </h2>
            <div className={frame.faqList}>
              {faqs.map(({ question, answer }) => (
                <details key={question} className={frame.faqItem}>
                  <summary>
                    <span>{tSite(question)}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 ${frame.faqIcon}`}
                      aria-hidden="true"
                    />
                  </summary>
                  <p>{tSite(answer)}</p>
                </details>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="open-source-final-cta"
            className={`${frame.band} ${frame.finalCta}`}
          >
            <div className={frame.finalPrimary}>
              <h2 id="open-source-final-cta" className={frame.leadText}>
                <strong>{tSite("Ready to build?")}</strong>{" "}
                {tSite(
                  "Install PyColors UI and render your first interface, or start from a complete frontend.",
                )}
              </h2>
              <div className={frame.heroActions}>
                <MarketingLinkButton>
                  <Link href="/docs/ui/installation">
                    <Code2 className="size-4" aria-hidden="true" />
                    {tSite("Install PyColors UI")}
                  </Link>
                </MarketingLinkButton>
                <MarketingLinkButton variant="outline">
                  <Link href="/starters/free">
                    {tSite("Explore Starter Free")}
                  </Link>
                </MarketingLinkButton>
              </div>
            </div>
            <div className={frame.finalSecondary}>
              <p>
                <strong>{tSite("Need a complete SaaS foundation?")}</strong>{" "}
                {tSite(
                  "Starter Pro adds auth, billing and protected routes already connected.",
                )}
              </p>
              <Link href="/starters/pro" className={frame.textLink}>
                {tSite("Explore Starter Pro")}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <p className={frame.contactNote}>
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                {tSite("A question about the right starting point?")}{" "}
                <Link href="/contact" className={frame.textLink}>
                  {tSite("Get in touch")}
                </Link>
              </p>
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
  return localizePageMetadata(metadata, "/open-source", locale);
}
