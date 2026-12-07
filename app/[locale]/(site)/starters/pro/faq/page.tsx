import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import { Container } from "@/components/container";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import { ArrowRight } from "lucide-react";
import { cn } from "@pycolors/ui";
import { StarterProFaqExplorer } from "@/components/starters/starter-pro-faq-explorer";

const title = "Starter Pro FAQ";
const description =
  "Find Starter Pro answers about setup, included features, purchase access, licensing and refunds, with links to documentation and support.";

import styles from "@/components/starters/starter-pro-faq.module.css";
import framed from "./faq-framed.module.css";

const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/starters/pro/faq" },
  openGraph: {
    title: `${title} — PyColors`,
    description,
    url: "/starters/pro/faq",
    siteName: "PyColors",
    type: "website",
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — PyColors`,
    description,
    images: ["/seo/twitter-main.png"],
  },
};

const nextSteps = [
  {
    title: "Prepare local setup",
    description: "Follow the prerequisites and checkpoints for your release.",
    href: "/docs/starter-pro/getting-started",
    label: "Read the setup guide",
  },
  {
    title: "Purchase or access question?",
    description:
      "Use the existing support route for a purchase or access issue.",
    href: "/orders/support",
    label: "Contact purchase support",
  },
  {
    title: "Missing your access link?",
    description: "Open purchase recovery using the email used at checkout.",
    href: "/orders/recover",
    label: "Recover purchase access",
  },
] as const;

export default function StarterProFaqPage() {
  const tSite = useCopy();

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn("focus:outline-none", frame.page, frame.medium)}
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <MarketingBreadcrumb route="/starters/pro/faq" />
            </div>
            <p className={frame.eyebrow}>{tSite("Starter Pro")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("Starter Pro questions, answered.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Find an answer before choosing Starter Pro or setting up your purchase. Browse by topic, search the existing buyer answers, and follow the relevant documentation.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <Link href="/starters/pro">{tSite("Explore Starter Pro")}</Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="/pricing">{tSite("View pricing")}</Link>
              </MarketingLinkButton>
            </div>
          </header>

          <div className={cn(frame.band, framed.explorer, styles.page)}>
            <span className={frame.cross} aria-hidden="true" />
            <StarterProFaqExplorer />
          </div>

          <section
            aria-labelledby="faq-next-steps"
            className={cn(frame.band, framed.nextSteps)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <h2 id="faq-next-steps" className={framed.nextTitle}>
              {tSite("Need a next step?")}
            </h2>
            <ul className={framed.stepGrid}>
              {nextSteps.map((step, index) => (
                <li key={step.href} className={framed.step}>
                  <span className={frame.cellLabel} aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{tSite(step.title)}</h3>
                  <p className={frame.cellText}>{tSite(step.description)}</p>
                  <Link href={step.href} className={frame.textLink}>
                    {tSite(step.label)}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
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
  return localizePageMetadata(metadata, "/starters/pro/faq", locale);
}
