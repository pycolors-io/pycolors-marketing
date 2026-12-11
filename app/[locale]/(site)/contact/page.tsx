import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { getStarterProEnquiry } from "@/lib/products/starter-pro-enquiry";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Clock,
  FileText,
  LifeBuoy,
  Mail,
  MessageSquareText,
  RefreshCcw,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import { GithubIcon } from "@/components/brand-icons";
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

const assurances = [
  {
    title: "Typical reply time",
    text: "A few business days, by email.",
    icon: Clock,
  },
  {
    title: "Read by a person",
    text: "Every message is read and answered by PyColors, not an automated queue.",
    icon: UserRound,
  },
  {
    title: "A clear next step",
    text: "An answer, a pointer to the right docs or a written scope for project work.",
    icon: Route,
  },
  {
    title: "Private by default",
    text: "Your details are only used to reply. No newsletter sign-up.",
    icon: ShieldCheck,
  },
] as const;

const projectRoutes = [
  {
    title: "Request a quote",
    description:
      "Priorities, deliverables, exclusions and milestones in a written proposal.",
    href: "/request-a-quote",
    icon: BriefcaseBusiness,
  },
] as const;

const purchaseRoutes = [
  {
    title: "Visit purchase support",
    description:
      "Your checkout email, product name and order reference, if available.",
    href: "/orders/support",
    icon: LifeBuoy,
  },
  {
    title: "Recover purchase access",
    description: "Missing or expired access link?",
    href: "/orders/recover",
    icon: RefreshCcw,
  },
] as const;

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

const githubHref = "https://github.com/pycolors";

export default async function ContactPage({
  searchParams,
}: PageProps<"/[locale]/contact">) {
  const [tSite, query] = await Promise.all([getCopy(), searchParams]);
  const enquiry = getStarterProEnquiry(query.interest);
  const emailHref = enquiry
    ? `mailto:contact@pycolors.com?subject=${encodeURIComponent(tSite(enquiry.subject))}`
    : "mailto:contact@pycolors.com?subject=PyColors%20enquiry";

  return (
    <main id="content" tabIndex={-1} className={frame.page}>
      <Container>
        <div className={`${frame.frame} ${framed.frame}`}>
          <div className={frame.formLayout}>
            <header className={frame.formIntro}>
              <div className={frame.formIntroBreadcrumb}>
                <MarketingBreadcrumb route="/contact" />
              </div>
              <p className={frame.eyebrow}>{tSite("Get in touch")}</p>
              <h1 className={frame.formIntroTitle}>
                {tSite("Contact PyColors.")}
              </h1>
              <p className={frame.formIntroLead}>
                {tSite(
                  "Choose your next starting point, clarify a product detail or get help with a purchase. Let’s find the right next step.",
                )}
              </p>
              <ul className={cn(frame.assuranceList, frame.assuranceGrid)}>
                {assurances.map(({ title, text, icon: Icon }) => (
                  <li key={title}>
                    <Icon className={frame.assuranceIcon} aria-hidden="true" />
                    <span>
                      <strong className={frame.assuranceTitle}>
                        {tSite(title)}
                      </strong>
                      <span className={frame.assuranceText}>{tSite(text)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </header>

            <div className={frame.formColumn}>
              <section
                aria-labelledby="general-contact-heading"
                className={frame.formCard}
              >
                <div className={framed.cardHeader}>
                  <span className={framed.cardIcon} aria-hidden="true">
                    <Mail className="size-4" />
                  </span>
                  <span className={frame.cellLabel}>
                    {tSite(enquiry?.product ?? "Product & general enquiries")}
                  </span>
                </div>
                <h2 id="general-contact-heading" className={framed.cardTitle}>
                  {tSite(enquiry?.heading ?? "Find the right starting point.")}
                </h2>
                <p className={framed.cardDescription}>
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
                  <MarketingLinkButton className="w-full">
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
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p>
                    <strong>{tSite("A helpful first message")}</strong>
                    {tSite(
                      "The product, a little project context and your question. For Starter Pro setup or adaptation,",
                    )}
                    {tSite(" ")}
                    <Link href="/request-a-quote">
                      {tSite("share a project brief")}
                    </Link>
                    {tSite(" ")}
                    {tSite(
                      "with your workflow, target environment, requested changes and budget range so we can define a written scope.",
                    )}
                  </p>
                </div>
              </section>
            </div>
          </div>

          <div className={cn(frame.band, framed.routes)}>
            <span className={frame.cross} aria-hidden="true" />
            <section
              aria-labelledby="project-contact-heading"
              className={framed.routeGroup}
            >
              <span className={frame.cellLabel}>{tSite("Project work")}</span>
              <h2 id="project-contact-heading" className={framed.routeTitle}>
                {tSite("Starting a project?")}
              </h2>
              <p className={framed.routeIntro}>
                {tSite(
                  "Custom software or a Starter Pro engagement, scoped in writing.",
                )}
              </p>
              <ul className={framed.routeList}>
                {projectRoutes.map(
                  ({ title, description, href, icon: Icon }) => (
                    <li key={href} className={framed.routeRow}>
                      <Icon
                        className={cn("size-4 shrink-0", framed.routeIcon)}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <Link href={href} className={framed.routeLink}>
                          {tSite(title)}
                        </Link>
                        <span className={framed.routeText}>
                          {tSite(description)}
                        </span>
                      </span>
                      <ArrowRight
                        className={cn("size-4 shrink-0", framed.routeArrow)}
                        aria-hidden="true"
                      />
                    </li>
                  ),
                )}
              </ul>
            </section>

            <section
              aria-labelledby="purchase-contact-heading"
              className={framed.routeGroup}
            >
              <span className={frame.cellLabel}>{tSite("Purchase help")}</span>
              <h2 id="purchase-contact-heading" className={framed.routeTitle}>
                {tSite("Already have a purchase?")}
              </h2>
              <p className={framed.routeIntro}>
                {tSite("You do not need a PyColors account to ask for help.")}
              </p>
              <ul className={framed.routeList}>
                {purchaseRoutes.map(
                  ({ title, description, href, icon: Icon }) => (
                    <li key={href} className={framed.routeRow}>
                      <Icon
                        className={cn("size-4 shrink-0", framed.routeIcon)}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <Link href={href} className={framed.routeLink}>
                          {tSite(title)}
                        </Link>
                        <span className={framed.routeText}>
                          {tSite(description)}
                        </span>
                      </span>
                      <ArrowRight
                        className={cn("size-4 shrink-0", framed.routeArrow)}
                        aria-hidden="true"
                      />
                    </li>
                  ),
                )}
              </ul>
            </section>

            <nav
              aria-labelledby="contact-resources-heading"
              className={framed.routeGroup}
            >
              <span className={frame.cellLabel}>{tSite("Learn")}</span>
              <h2 id="contact-resources-heading" className={framed.routeTitle}>
                {tSite("A few answers, already here.")}
              </h2>
              <p className={framed.routeIntro}>
                {tSite(
                  "Compare the options and see how everything fits together.",
                )}
              </p>
              <ul className={framed.routeList}>
                {resources.map(({ title, description, href, icon: Icon }) => (
                  <li key={href} className={framed.routeRow}>
                    <Icon
                      className={cn("size-4 shrink-0", framed.routeIcon)}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <Link href={href} className={framed.routeLink}>
                        {tSite(title)}
                      </Link>
                      <span className={framed.routeText}>
                        {tSite(description)}
                      </span>
                    </span>
                    <ArrowRight
                      className={cn("size-4 shrink-0", framed.routeArrow)}
                      aria-hidden="true"
                    />
                  </li>
                ))}
                <li className={framed.routeRow}>
                  <GithubIcon
                    className={cn("size-4 shrink-0", framed.routeIcon)}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <a
                      href={githubHref}
                      className={framed.routeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {tSite("PyColors on GitHub")}
                      <span className="sr-only">
                        {" "}
                        {tSite("(opens in a new tab)")}
                      </span>
                    </a>
                    <span className={framed.routeText}>
                      {tSite("Open-source packages, issues and releases.")}
                    </span>
                  </span>
                  <ArrowUpRight
                    className={cn("size-4 shrink-0", framed.routeArrow)}
                    aria-hidden="true"
                  />
                </li>
              </ul>
            </nav>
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
  return localizePageMetadata(metadata, "/contact", locale);
}
