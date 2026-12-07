import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { getStarterProEnquiry } from "@/lib/products/starter-pro-enquiry";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowRight,
  BookOpen,
  FileText,
  LifeBuoy,
  Mail,
  MessageSquareText,
  ReceiptText,
  RefreshCcw,
  SlidersHorizontal,
} from "lucide-react";

import { Container } from "@/components/container";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { SupportEmail } from "@/components/marketing/support-email";
import frame from "@/components/marketing/framed-page.module.css";
import { cn } from "@pycolors/ui";
import framed from "./contact-framed.module.css";

const description =
  "Ask about PyColors products, licenses or your next project. Already purchased? Find purchase support and access recovery in one place.";

const metadata: Metadata = {
  title: "Contact PyColors",
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact PyColors",
    description,
    url: "/contact",
    siteName: "PyColors",
    images: ["/seo/og-main.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact PyColors",
    description,
    images: ["/seo/twitter-main.png"],
  },
};

const resources = [
  {
    title: "Compare products",
    description: "Find the right starting point.",
    href: "/pricing",
    icon: SlidersHorizontal,
  },
  {
    title: "Understand the license",
    description: "Review usage and permissions.",
    href: "/license",
    icon: FileText,
  },
  {
    title: "Explore the docs",
    description: "Installation, examples and guides.",
    href: "/docs",
    icon: BookOpen,
  },
] as const;

export default async function ContactPage({
  searchParams,
}: PageProps<"/[locale]/contact">) {
  const [tSite, query] = await Promise.all([getCopy(), searchParams]);
  const enquiry = getStarterProEnquiry(query.interest);
  const emailHref = enquiry
    ? `mailto:contact@pycolors.com?subject=${encodeURIComponent(tSite(enquiry.subject))}`
    : "mailto:contact@pycolors.com?subject=PyColors%20enquiry";

  return (
    <main id="content" tabIndex={-1} className={cn(frame.page, frame.medium)}>
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <MarketingBreadcrumb route="/contact" />
            </div>
            <p className={frame.eyebrow}>{tSite("Get in touch")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("Contact PyColors.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Choose your next starting point, clarify a product detail or get help with a purchase. Let’s find the right next step.",
              )}
            </p>
          </header>

          <div className={cn(frame.band, framed.contactGrid)}>
            <span className={frame.cross} aria-hidden="true" />
            <section
              aria-labelledby="general-contact-heading"
              className={framed.cell}
            >
              <div className={framed.cellHeader}>
                <span className={framed.icon}>
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <span className={frame.cellLabel}>
                  {tSite(enquiry?.product ?? "Product & general enquiries")}
                </span>
              </div>
              <h2 id="general-contact-heading" className={framed.cellTitle}>
                {tSite(enquiry?.heading ?? "Find the right starting point.")}
              </h2>
              <p className={framed.description}>
                {tSite(
                  enquiry?.description ??
                    "Choosing a starter, checking a license or exploring PyColors? Tell us what you are building and what you would like to clarify.",
                )}
              </p>
              <div className={framed.email}>
                <SupportEmail
                  email="contact@pycolors.com"
                  label={tSite("Email PyColors directly")}
                  copyLabel="Copy contact email"
                />
              </div>
              <div className={framed.action}>
                <MarketingLinkButton>
                  <a href={emailHref}>{tSite("Write to PyColors")}</a>
                </MarketingLinkButton>
                <p className={framed.caption}>
                  {tSite(
                    "Opens your email app. If nothing opens, copy the address above.",
                  )}
                </p>
              </div>
              <div className={framed.note}>
                <MessageSquareText
                  className="size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  <strong>{tSite("A helpful first message")}</strong>
                  {tSite(
                    "The product, a little project context and your question. For Starter Pro setup or adaptation,",
                  )}
                  {tSite(" ")}
                  <Link
                    href="/request-a-quote"
                    className="underline underline-offset-4"
                  >
                    {tSite("share a project brief")}
                  </Link>
                  {tSite(" ")}
                  {tSite(
                    "with your workflow, target environment, requested changes and budget range so we can define a written scope.",
                  )}
                </p>
              </div>
            </section>

            <section
              aria-labelledby="purchase-contact-heading"
              className={framed.cell}
            >
              <div className={framed.cellHeader}>
                <span className={framed.icon}>
                  <LifeBuoy className="size-4" aria-hidden="true" />
                </span>
                <span className={frame.cellLabel}>
                  {tSite("Purchase support")}
                </span>
              </div>
              <h2 id="purchase-contact-heading" className={framed.cellTitle}>
                {tSite("Already have a purchase?")}
              </h2>
              <p className={framed.description}>
                {tSite(
                  "Get help with a payment, an invoice or a download. Purchase support brings the right contact details and next steps together.",
                )}
              </p>
              <div className={framed.details}>
                <ReceiptText className="size-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className={framed.detailTitle}>
                    {tSite("Have your purchase details handy.")}
                  </p>
                  <p>
                    {tSite(
                      "Your checkout email, product name and order reference, if available.",
                    )}
                  </p>
                </div>
              </div>
              <div className={framed.action}>
                <MarketingLinkButton variant="outline">
                  <Link href="/orders/support">
                    {tSite("Visit purchase support")}
                  </Link>
                </MarketingLinkButton>
                <p className={framed.caption}>
                  {tSite("You do not need a PyColors account to ask for help.")}
                </p>
              </div>
              <Link href="/orders/recover" className={framed.recovery}>
                <RefreshCcw className="size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">
                  <span className={framed.recoveryLabel}>
                    {tSite("Missing or expired access link?")}
                  </span>
                  <span className={framed.recoveryTitle}>
                    {tSite("Recover purchase access")}
                  </span>
                </span>
                <ArrowRight
                  className="ml-auto size-4 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </section>
          </div>

          <nav
            aria-labelledby="contact-resources-heading"
            className={cn(frame.band, frame.split)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={frame.splitIntro}>
              <p className={frame.cellLabel}>{tSite("Keep exploring")}</p>
              <h2 id="contact-resources-heading" className={framed.splitTitle}>
                {tSite("A few answers, already here.")}
              </h2>
              <p>
                {tSite(
                  "Compare the options and see how everything fits together.",
                )}
              </p>
            </div>
            <ul className={framed.resourceList}>
              {resources.map(({ title, description, href, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className={framed.resourceLink}>
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className={framed.resourceTitle}>
                        {tSite(title)}
                      </span>
                      <span className={frame.cellText}>
                        {tSite(description)}
                      </span>
                    </span>
                    <ArrowRight
                      className="ml-auto size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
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
  return localizePageMetadata(metadata, "/contact", locale);
}
