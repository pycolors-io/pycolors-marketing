import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileClock,
  Globe,
  LayoutTemplate,
  Tag,
} from "lucide-react";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import {
  MarketingPill,
  MarketingPillList,
} from "@/components/marketing/pill-list";
import frame from "@/components/marketing/framed-page.module.css";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { KITEBASE } from "@/lib/products/kitebase";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import framed from "./kitebase-framed.module.css";

const description =
  "Kitebase is a free, MIT-licensed Next.js landing page template for developer tools and API platforms: landing, pricing and changelog pages built with PyColors UI.";

const metadata: Metadata = {
  title: "Kitebase — Free Next.js Developer Tool Template",
  description,
  alternates: { canonical: KITEBASE.href },
  openGraph: {
    title: "Kitebase — Free Next.js Developer Tool Template",
    description,
    url: KITEBASE.href,
    siteName: "PyColors",
    type: "website",
    images: [
      {
        url: KITEBASE.captures.landing.dark,
        width: KITEBASE.captures.width,
        height: KITEBASE.captures.height,
        alt: "Kitebase landing page in dark mode",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kitebase — Free Next.js Developer Tool Template",
    description,
    images: [KITEBASE.captures.landing.dark],
  },
};

const included = [
  {
    icon: LayoutTemplate,
    title: "Landing page",
    text: "Hero with a product panel, how it works, features, SDK snippets in tabs, observability, pricing, FAQ and a final call to action.",
  },
  {
    icon: Tag,
    title: "Pricing page",
    text: "Three plans with a monthly and yearly switch, a full comparison table and a pricing FAQ.",
  },
  {
    icon: FileClock,
    title: "Changelog page",
    text: "Dated release entries you can extend as your product ships.",
  },
  {
    icon: Globe,
    title: "SEO and your own domain",
    text: "Canonical URLs, Open Graph and Twitter cards, a generated share image, sitemap.xml and robots.txt, all built from one public URL.",
  },
] as const;

const steps = [
  {
    title: "Get the source",
    text: "Clone the MIT-licensed repository and install dependencies with pnpm.",
  },
  {
    title: "Replace the content",
    text: "Edit copy, plans, FAQ and changelog in src/data, and your name, navigation and links in src/config/site.ts.",
  },
  {
    title: "Deploy on your domain",
    text: "Set NEXT_PUBLIC_APP_URL to your public URL, then build and deploy on Vercel or any Node.js host.",
  },
] as const;

const faqs = [
  {
    question: "Is Kitebase really free?",
    answer:
      "Yes. The source is published under the MIT license. You can use it for personal and commercial projects, including client work, and adapt it freely.",
  },
  {
    question: "Is Kitebase a real product?",
    answer:
      "No. Kitebase is a fictional event API used to demonstrate a complete marketing site. Replace the copy, plans and sample data with your own product.",
  },
  {
    question: "Does it include authentication, billing or a backend?",
    answer:
      "No. Kitebase is a frontend landing page. Sign-up buttons, checkout and the API shown on the page are not connected. Starter Pro provides authentication, Stripe billing and a database when you need them.",
  },
  {
    question: "Can I deploy it on my own domain?",
    answer:
      "Yes. Set NEXT_PUBLIC_APP_URL to your domain before building. Canonical URLs, social cards, the sitemap and robots.txt then use it. On Vercel, the project's production domain is used when the variable is not set.",
  },
  {
    question: "How does Kitebase compare with NA-AI Landing?",
    answer:
      "Kitebase is free and suits developer tools and API platforms. NA-AI Landing is a paid template designed for AI, analytics and SaaS products, with its own sections and setup documentation.",
  },
] as const;

export default function KitebasePage() {
  const tSite = useCopy();
  const starterPro = PRODUCT_DISPLAY["starter-pro"];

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
              <MarketingBreadcrumb route="/templates/kitebase" />
            </div>
            <p className={frame.eyebrow}>
              {tSite("Kitebase · Free template · MIT license")}
            </p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("A free landing page for your developer tool.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Landing, pricing and changelog pages for an API platform or developer product. Built with Next.js and PyColors UI, ready to make your own.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <a
                  href={KITEBASE.demoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-mono-product-link
                >
                  {tSite("Open the live demo")}{" "}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">
                    {tSite(" (opens in a new tab)")}
                  </span>
                </a>
              </MarketingLinkButton>
              {KITEBASE.sourcePublished ? (
                <MarketingLinkButton variant="outline">
                  <a
                    href={KITEBASE.repositoryUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <Code2 className="size-4" aria-hidden="true" />
                    {tSite("View the source on GitHub")}
                    <span className="sr-only">
                      {tSite(" (opens in a new tab)")}
                    </span>
                  </a>
                </MarketingLinkButton>
              ) : null}
              <MarketingLinkButton variant="outline">
                <Link href={KITEBASE.docsHref}>
                  {tSite("Read the documentation")}{" "}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </MarketingLinkButton>
            </div>
            {KITEBASE.sourcePublished ? null : (
              <p className={framed.heroNote}>
                {tSite(
                  "The source repository opens with the public release. The live demo is available now.",
                )}
              </p>
            )}
            <MarketingPillList
              aria-label={tSite("Kitebase foundations")}
              className={framed.pills}
            >
              {["Next.js", "TypeScript", "Tailwind CSS", "PyColors UI"].map(
                (item) => (
                  <MarketingPill key={item}>{tSite(item)}</MarketingPill>
                ),
              )}
            </MarketingPillList>
          </header>

          <section
            id="kitebase-preview"
            aria-labelledby="kitebase-preview-title"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.previewIntro}>
              <h2
                id="kitebase-preview-title"
                className={frame.sectionTitleLeft}
              >
                {tSite("Three pages, light and dark.")}
              </h2>
              <a href="#kitebase-included" className={frame.textLink}>
                {tSite("See what is included")}{" "}
                <ArrowDown className="size-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className={framed.gallery}>
              {(
                [
                  [
                    "landing",
                    "Landing page",
                    "Kitebase landing page in {value0} mode",
                  ],
                  [
                    "pricing",
                    "Pricing page",
                    "Kitebase pricing page in {value0} mode",
                  ],
                ] as const
              ).map(([page, label, alt]) => (
                <figure key={page} className={framed.capture}>
                  <span className={framed.captureMedia}>
                    {(["light", "dark"] as const).map((mode) => (
                      <Image
                        key={mode}
                        src={KITEBASE.captures[page][mode]}
                        alt={tSite(alt, { value0: tSite(mode) })}
                        width={KITEBASE.captures.width}
                        height={KITEBASE.captures.height}
                        sizes="(min-width: 91.5rem) 680px, (min-width: 64rem) 47vw, 92vw"
                        className={
                          mode === "light"
                            ? "block dark:hidden"
                            : "hidden dark:block"
                        }
                      />
                    ))}
                  </span>
                  <figcaption>{tSite(label)}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section
            id="kitebase-included"
            aria-labelledby="kitebase-included-title"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.previewIntro}>
              <h2
                id="kitebase-included-title"
                className={frame.sectionTitleLeft}
              >
                {tSite("What is included")}
              </h2>
            </div>
            <div className={frame.capabilityGrid}>
              {included.map(({ icon: Icon, title, text }) => (
                <div key={title} className={frame.capability}>
                  <Icon className="size-5" aria-hidden="true" />
                  <h3>{tSite(title)}</h3>
                  <p className={frame.cellText}>{tSite(text)}</p>
                </div>
              ))}
            </div>
            <ul className={framed.checklist}>
              {[
                "Light and dark themes with a theme switch",
                "Keyboard-accessible tabs, native FAQ disclosures and a skip link",
                "Content in TypeScript files, no CMS required",
                "System fonts only: no external font requests",
              ].map((item) => (
                <MarketingCheckItem key={item}>
                  {tSite(item)}
                </MarketingCheckItem>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="kitebase-start-title"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={frame.split}>
              <div className={frame.splitIntro}>
                <h2 id="kitebase-start-title">
                  {tSite("From template to your domain")}
                </h2>
                <p>
                  {tSite(
                    "Three steps take Kitebase from the repository to your own URL.",
                  )}
                </p>
              </div>
              <ol className={frame.pathList}>
                {steps.map((step, index) => (
                  <li key={step.title} className={framed.step}>
                    <span aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{tSite(step.title)}</h3>
                      <p>{tSite(step.text)}</p>
                    </div>
                  </li>
                ))}
                <li>
                  <Link
                    href={`${KITEBASE.docsHref}/deployment`}
                    className={frame.textLink}
                  >
                    {tSite("Read the deployment guide")}{" "}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              </ol>
            </div>
          </section>

          <section aria-labelledby="kitebase-next-title" className={frame.band}>
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.next}>
              <div>
                <p className={frame.cellLabel}>{tSite("When you need more")}</p>
                <h2 id="kitebase-next-title" className={frame.sectionTitleLeft}>
                  {tSite("Your landing page is live. Now build the product.")}
                </h2>
                <p className={frame.cellText}>
                  {tSite(
                    "Kitebase covers the marketing site. Starter Pro adds the application behind it: accounts and workspaces, Stripe billing, transactional email and a product dashboard, on the same PyColors UI.",
                  )}
                </p>
              </div>
              <div className={framed.nextActions}>
                <MarketingLinkButton>
                  <Link
                    href="/starters/pro"
                    data-catalog-action="product"
                    data-catalog-product="starter-pro"
                  >
                    {tSite("Explore Starter Pro — {value0}", {
                      value0: starterPro.priceLabel,
                    })}{" "}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </MarketingLinkButton>
                <Link href="/starters/free" className={frame.textLink}>
                  {tSite("Start with Starter Free")}{" "}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/ui"
                  className={frame.textLink}
                  data-catalog-action="product"
                  data-catalog-product="ui"
                >
                  {tSite("Explore PyColors UI")}{" "}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <MarketingFaqSection
            id="kitebase-faq"
            aria-labelledby="kitebase-faq-heading"
            width="full"
            className={frame.band}
          >
            <MarketingFaq
              titleId="kitebase-faq-heading"
              title={tSite("Questions about Kitebase")}
              description={tSite(
                "What the template covers, and what you still add.",
              )}
              items={faqs}
            />
          </MarketingFaqSection>

          <section
            aria-labelledby="kitebase-final-title"
            className={frame.finalCta}
          >
            <div className={frame.finalPrimary}>
              <h2 id="kitebase-final-title" className={frame.sectionTitleLeft}>
                {tSite("Start from Kitebase. Grow into Starter Pro.")}
              </h2>
              <Link href="/templates" className={frame.textLink}>
                {tSite("Back to templates")}{" "}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className={frame.finalSecondary}>
              <MarketingLinkButton>
                <a
                  href={KITEBASE.demoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {tSite("Open the live demo")}{" "}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">
                    {tSite(" (opens in a new tab)")}
                  </span>
                </a>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href={KITEBASE.docsHref}>
                  {tSite("Read the documentation")}
                </Link>
              </MarketingLinkButton>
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
  return localizePageMetadata(metadata, KITEBASE.href, locale);
}
