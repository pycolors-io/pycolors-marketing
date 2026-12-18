import { SaasProductShowcase } from "@/components/marketing/saas-product-showcase";
import { ArrowDown, ArrowRight, BookOpen } from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { ProductFlow } from "@/components/marketing/product-flow";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { UPGRADE_DISPLAY } from "@/lib/products/public-catalog";
import { STARTER_PRO_MOBILE_PREVIEW as mobile } from "@/lib/products/starter-pro-mobile-preview";
import { BuyProductButton } from "@/components/pricing/buy-product-button";
import {
  StarterPlatformAlternatives,
  StarterPlatformOverview,
  StarterPlatformSetup,
} from "./starter-platform-content";
import { StarterTechnologyStack } from "./starter-technology-stack";
import styles from "@/components/starters/starter-mobile.module.css";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "@/components/marketing/commerce-framed.module.css";
import platform from "./starter-pro-platform-framed.module.css";
import { cn } from "@pycolors/ui";

const faqs = [
  {
    question: "Which native journeys are included?",
    answer:
      "The native app supports verified email/password sign-in, session restoration, workspace selection, project creation, project details, task lists and account information. Registration and password recovery open in the browser on your configured backend. Check the README in your download for the task actions supported by that version. Native social login, native signup and offline replay are unavailable.",
    links: [{ href: "/docs/starter-pro/mobile", label: "Mobile setup guide" }],
  },
  {
    question: "Can I buy Mobile without the Web product?",
    answer:
      "Yes. Mobile includes native iOS and Android source and a compatible backend source, configuration, database schema and setup guides. A Web purchase is not required. The Web application interface is included only in the Web and Fullstack offers.",
  },
  {
    question: "What does Fullstack include?",
    answer:
      "Fullstack combines the complete Web source, the native Mobile source and a shared API. Your Web and Mobile applications use the same backend, accounts and data. You configure and operate the services yourself.",
  },
  {
    question: "Can I upgrade an existing purchase?",
    answer:
      "An existing Web purchase can upgrade to Fullstack for {value0} including VAT, regardless of its original Web price. A Mobile purchase can upgrade for {value1} including VAT. Open your original purchase access link, or request a fresh one through purchase recovery. The server verifies the original order before offering an upgrade; an email address alone is not proof of purchase.",
    links: [{ href: "/orders/recover", label: "Recover purchase access" }],
  },
  {
    question: "Do I receive a signed native application?",
    answer:
      "You receive source code and setup instructions, not an App Store or Google Play binary, hosting or a managed backend. Configure your own providers and Apple/Google accounts, build and validate the native applications, then follow the stores’ distribution requirements. A Hermes export is not an installed-device or store-approval result.",
  },
  {
    question: "What happens after payment?",
    answer:
      "After the server verifies payment, PyColors processes your order and sends a private claim link for the purchased ZIP. Payment, email delivery and a completed download are separate steps. Use purchase recovery for a missing or expired access link.",
    links: [{ href: "/orders/recover", label: "Recover purchase access" }],
  },
  {
    question: "Which source licence applies?",
    answer:
      "One licence covers one individual or legal entity and unlimited end products. A client needs their own licence to access the source code. Redistribution as a competing kit is prohibited and third-party licences remain applicable. Earlier purchases retain any more favourable rights in their original terms.",
    links: [{ href: "/license", label: "Review the license" }],
  },
] as const;

export function StarterProPlatformPage({
  productSlug = "starter-pro-mobile",
}: Readonly<{ productSlug?: "starter-pro-mobile" | "starter-pro-fullstack" }>) {
  const tSite = useCopy();
  const offer = productSlug === "starter-pro-mobile" ? mobile : mobile.bundle;
  const isMobile = productSlug === "starter-pro-mobile";
  const guideLabel =
    productSlug === "starter-pro-mobile"
      ? "Mobile setup guide"
      : "Fullstack setup guide";
  const localizedFaqs = faqs.map((item) => ({
    ...item,
    answer: tSite(item.answer, {
      value0: UPGRADE_DISPLAY["web-to-fullstack"].priceLabel,
      value1: UPGRADE_DISPLAY["mobile-to-fullstack"].priceLabel,
    }),
  }));
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "focus:outline-none",
        frame.page,
        frame.medium,
        styles.page,
        framed.page,
      )}
      data-starter-product={productSlug}
      data-mono-accent={isMobile ? "mobile" : "fullstack"}
    >
      <Container>
        <div className={cn(frame.frame, framed.stack)}>
          <div data-marketing-hero="cool">
            <header className={frame.hero}>
              <div className={framed.breadcrumb}>
                <MarketingBreadcrumb route={offer.href} />
              </div>
              <section className={framed.heroCopy}>
                <p className={frame.eyebrow}>
                  <span>{tSite(offer.name)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tSite(offer.status)}</span>
                </p>
                <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
                  {tSite(
                    productSlug === "starter-pro-mobile"
                      ? "Your product. Native from the start."
                      : "One foundation for Web and native apps.",
                  )}
                </h1>
                <p className={frame.heroDescription}>
                  {tSite(offer.description)}
                </p>
                <div className={cn(frame.heroActions, platform.heroActions)}>
                  <BuyProductButton
                    productSlug={offer.slug}
                    locale={tSite.locale}
                    fullWidth={false}
                    label={tSite("Buy {value0} — {value1}", {
                      value0: tSite(offer.name),
                      value1: offer.priceLabel,
                    })}
                  />
                  <MarketingLinkButton variant="outline">
                    <Link href={offer.docsHref}>
                      <BookOpen
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      {tSite(guideLabel)}
                    </Link>
                  </MarketingLinkButton>
                </div>
                <div className={cn(styles.heroDetails, platform.heroDetails)}>
                  <p className={framed.heroNote}>
                    {tSite(
                      "One-time source licence · VAT included. Hosting, third-party services and Apple/Google accounts are configured by you.",
                    )}
                  </p>
                  <div className={styles.contextLinks}>
                    <Link href="#included">
                      {tSite("Explore the included source")}
                    </Link>
                    <Link href="#technology">{tSite("Explore the stack")}</Link>
                    <Link href="#source-guides">
                      {tSite("Explore the setup")}
                      <ArrowDown
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </section>
            </header>

            <div className={cn(frame.band, framed.console, framed.wideSection)}>
              <span className={frame.cross} aria-hidden="true" />
              <figure
                data-graphite-panel
                data-marketing-motion="off"
                className={cn(framed.consoleFigure, platform.visual)}
              >
                <SaasProductShowcase
                  product={isMobile ? "mobile" : "fullstack"}
                  priority
                  sizes="(min-width: 91.5rem) 1400px, 94vw"
                />
                <figcaption className={platform.caption}>
                  <span className={platform.captionTitle}>
                    {tSite(offer.stack)}
                  </span>
                  <span>
                    {tSite(
                      isMobile
                        ? "iOS simulator"
                        : "Web project workspace and native iOS welcome screen",
                    )}
                  </span>
                  <p>
                    {tSite(
                      isMobile
                        ? "Workspace selection, project creation and task lists."
                        : "Shared backend source for the same accounts and data.",
                    )}
                  </p>
                  <Link href="/demo#demo-mobile" className={frame.textLink}>
                    {tSite("View the mobile preview")}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </figcaption>
              </figure>
            </div>
          </div>

          <div className={platform.flow}>
            <ProductFlow product={isMobile ? "mobile" : "fullstack"} />
          </div>
          <StarterPlatformOverview productSlug={productSlug} />
          <StarterTechnologyStack productSlug={productSlug} />
          <StarterPlatformSetup productSlug={productSlug} />
          <MarketingSectionShell
            data-mono-band
            id="purchase"
            width="full"
            className={cn(framed.chapter, framed.crossed)}
            aria-labelledby="purchase-title"
          >
            <div className={cn(styles.purchasePanel, platform.purchasePanel)}>
              <div className={styles.purchaseCopy}>
                <p className={styles.cardEyebrow}>{tSite(offer.name)}</p>
                <h2 id="purchase-title">
                  {tSite(
                    productSlug === "starter-pro-mobile"
                      ? "Build your next native product."
                      : "Build across Web and Mobile.",
                  )}
                </h2>
                <p className={styles.cardDescription}>
                  {tSite(offer.description)}
                </p>
                <div className={styles.contextLinks}>
                  <Link href={offer.docsHref}>{tSite(guideLabel)}</Link>
                  <Link href="/license">{tSite("Review the license")}</Link>
                  <Link href="/orders/support">
                    {tSite("Purchase support")}
                  </Link>
                </div>
              </div>
              <div className={styles.purchaseActions}>
                <p className={styles.purchasePrice}>{offer.priceLabel}</p>
                <p className={styles.purchaseQualifier}>
                  {tSite("One-time payment · VAT included")}
                </p>
                <BuyProductButton
                  productSlug={offer.slug}
                  locale={tSite.locale}
                  label={tSite("Buy {value0} — {value1}", {
                    value0: tSite(offer.name),
                    value1: offer.priceLabel,
                  })}
                />
                <p className={styles.purchaseNote}>
                  {tSite(
                    "Source code and setup guides. Hosting, provider accounts and native distribution are configured by you.",
                  )}
                </p>
              </div>
            </div>
          </MarketingSectionShell>

          <MarketingFaqSection
            width="full"
            className={cn(framed.faqSection, framed.crossed)}
            aria-labelledby="mobile-faq-title"
          >
            <MarketingFaq
              titleId="mobile-faq-title"
              className={framed.faq}
              title={tSite("Before you choose your source licence.")}
              description={tSite(
                "Included source, purchase access, upgrades and your deployment responsibilities.",
              )}
              items={localizedFaqs}
            />
          </MarketingFaqSection>
          <StarterPlatformAlternatives productSlug={productSlug} />
        </div>
      </Container>
    </main>
  );
}
