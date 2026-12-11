import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { getCopy } from "@/lib/i18n/server-copy";
import { localizedAlternates } from "@/lib/i18n/routes";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import { Container } from "@/components/container";
import { QuoteRequestForm } from "@/components/quotes/quote-request-form";
import { QUOTE_SERVICES } from "@/lib/products/project-services";
import { quoteService } from "@/lib/quotes/quote-request";
import frame from "@/components/marketing/framed-page.module.css";
import { cn } from "@pycolors/ui";
import { Clock, Mail, ShieldCheck, UserRound } from "lucide-react";
import framed from "./request-a-quote-framed.module.css";

const assurances = [
  {
    title: "Typical reply time",
    text: "A few business days, by email.",
    icon: Clock,
  },
  {
    title: "Reviewed by PyColors",
    text: "Your brief is read directly by PyColors before any quote is prepared.",
    icon: UserRound,
  },
  {
    title: "Private by default",
    text: "Used only to assess and answer your request. No newsletter sign-up.",
    icon: ShieldCheck,
  },
] as const;

const description =
  "Discuss a custom SaaS application, business tool or Starter Pro engagement. Share your project and receive a scoped proposal from PyColors.";
const metadata: Metadata = {
  title: "Discuss your project · PyColors",
  description,
  alternates: {
    canonical: "/request-a-quote",
    languages: localizedAlternates("quote", "en").languages,
  },
  openGraph: {
    locale: "en_US",
    alternateLocale: "fr_FR",
    title: "Discuss your project · PyColors",
    description,
    url: "/request-a-quote",
    type: "website",
    images: ["/seo/og-main.png"],
  },
};

export default async function QuoteRequestPage({
  searchParams,
}: PageProps<"/[locale]/request-a-quote">) {
  const tSite = await getCopy();

  const params = await searchParams;
  const initialService = quoteService(params.service);
  return (
    <main id="content" tabIndex={-1} className={frame.page}>
      <Container>
        <div className={frame.frame}>
          <div className={frame.formLayout}>
            <header className={frame.formIntro}>
              <div className={frame.formIntroBreadcrumb}>
                <MarketingBreadcrumb route="/request-a-quote" />
              </div>
              <p className={frame.eyebrow}>{tSite("PyColors Services")}</p>
              <h1 className={frame.formIntroTitle}>
                {tSite("A clear scope for your next product.")}
              </h1>
              <p className={frame.formIntroLead}>
                {tSite(
                  "Tell us what you’re building. We’ll review your workflow, define the deliverables and prepare a written proposal.",
                )}
              </p>
              <ul className={frame.assuranceList}>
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

            <div className={cn(frame.formColumn, framed.formColumn)}>
              <div className={cn(frame.formCard, framed.formCard)}>
                <QuoteRequestForm initialService={initialService} />
              </div>
            </div>

            <div className={frame.formAside}>
              <section
                className={framed.group}
                aria-labelledby="quote-steps-heading"
              >
                <span className={frame.cellLabel}>
                  {tSite("What happens next")}
                </span>
                <h2 id="quote-steps-heading" className={framed.groupTitle}>
                  {tSite("How it works")}
                </h2>
                <ol className={framed.steps}>
                  {[
                    [
                      "Share the essentials",
                      "Your workflow, budget and desired timeline give us a starting point.",
                    ],
                    [
                      "Define the scope",
                      "We clarify deliverables, integrations and acceptance checks with you.",
                    ],
                    [
                      "Review a written quote",
                      "Agree on the price, responsibilities and follow-up before work begins.",
                    ],
                  ].map(([title, detail], index) => (
                    <li key={title}>
                      <span className={framed.stepIndex} aria-hidden="true">
                        0{tSite(index + 1)}
                      </span>
                      <div>
                        <h3>{tSite(title)}</h3>
                        <p>{tSite(detail)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section
                className={framed.group}
                aria-labelledby="quote-scope-heading"
              >
                <span className={frame.cellLabel}>
                  {tSite("Your project. A clear scope.")}
                </span>
                <h2 id="quote-scope-heading" className={framed.groupTitle}>
                  {tSite("Help where it moves your product forward.")}
                </h2>
                <ul className={framed.services}>
                  {QUOTE_SERVICES.map((service) => (
                    <li
                      className={framed.service}
                      data-service={service.id}
                      key={service.id}
                    >
                      <section aria-labelledby={`quote-${service.id}-title`}>
                        <div className={framed.serviceHeader}>
                          <h3 id={`quote-${service.id}-title`}>
                            {tSite(service.title)}
                          </h3>
                          <strong>{tSite(service.priceLabel)}</strong>
                        </div>
                        <p>{tSite(service.deliverable)}</p>
                        <Link
                          href={service.example.href}
                          className={framed.inlineLink}
                        >
                          {tSite(
                            service.id === "custom-product"
                              ? "Explore our reference implementation"
                              : "View example delivery",
                          )}
                        </Link>
                      </section>
                    </li>
                  ))}
                </ul>
              </section>

              <section
                className={framed.notes}
                aria-labelledby="proposal-outline-heading"
              >
                <h2 id="proposal-outline-heading" className={framed.noteTitle}>
                  {tSite("Your quote, prepared by PyColors.")}
                </h2>
                <p>
                  {tSite(
                    "After reviewing your brief, we prepare the scope, deliverables, timeline and itemized budget for your review.",
                  )}
                  {tSite(" ")}
                  <a
                    href={tSite.href("/request-a-quote/template")}
                    className={framed.noteLink}
                  >
                    {tSite("See what a proposal includes")}
                  </a>
                </p>
                <p className={framed.emailLine}>
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {tSite("Prefer to email?")}
                    {tSite(" ")}
                    <a href="mailto:contact@pycolors.com?subject=Starter%20Pro%20quote%20request">
                      contact@pycolors.com
                    </a>
                  </span>
                </p>
                <p className={framed.scope}>
                  {tSite(
                    "Your proposal itemizes development, any source licence and provider costs. Scope and included follow-up are agreed in writing. Review",
                  )}
                  {tSite(" ")}
                  <Link href="/docs/starter-pro/implementation-support">
                    {tSite("scope and support")}
                  </Link>
                  {tSite(" ")}
                  {tSite("or")}
                  {tSite(" ")}
                  <Link href="/pricing#implementation">
                    {tSite("compare the engagements")}
                  </Link>
                  .
                </p>
              </section>
            </div>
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
  return localizePageMetadata(metadata, "/request-a-quote", locale);
}
