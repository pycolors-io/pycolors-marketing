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
import framed from "./request-a-quote-framed.module.css";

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
    <main id="content" tabIndex={-1} className={cn(frame.page, frame.medium)}>
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <MarketingBreadcrumb route="/request-a-quote" />
            </div>
            <p className={frame.eyebrow}>{tSite("PyColors Services")}</p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("A clear scope for your next product.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "Tell us what you’re building. We’ll review your workflow, define the deliverables and prepare a written proposal.",
              )}
            </p>
          </header>
          <div className={cn(frame.band, framed.layout)}>
            <span className={frame.cross} aria-hidden="true" />
            <aside
              className={framed.context}
              aria-labelledby="quote-scope-heading"
            >
              <span className={frame.cellLabel}>
                {tSite("Your project. A clear scope.")}
              </span>
              <h2 id="quote-scope-heading" className={framed.contextTitle}>
                {tSite("Help where it moves your product forward.")}
              </h2>
              <p className={framed.intro}>
                {tSite(
                  "Tell us about your users and the work they need to do. We can scope a custom product, configure Starter Pro or extend an existing workflow.",
                )}
              </p>
              <div className={framed.services}>
                {QUOTE_SERVICES.map((service) => (
                  <section
                    className={framed.service}
                    data-service={service.id}
                    key={service.id}
                    aria-labelledby={`quote-${service.id}-title`}
                  >
                    <h3 id={`quote-${service.id}-title`}>
                      {tSite(service.title)}
                    </h3>
                    <strong>{tSite(service.priceLabel)}</strong>
                    <p>{tSite(service.deliverable)}</p>
                    <Link
                      href={service.example.href}
                      className="mt-2 inline-flex min-h-11 items-center text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      {tSite(
                        service.id === "custom-product"
                          ? "Explore our reference implementation"
                          : "View example delivery",
                      )}
                    </Link>
                  </section>
                ))}
              </div>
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
                    <span aria-hidden="true">0{tSite(index + 1)}</span>
                    <div>
                      <h3>{tSite(title)}</h3>
                      <p>{tSite(detail)}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <section
                className={framed.proposal}
                aria-labelledby="proposal-outline-heading"
              >
                <h3 id="proposal-outline-heading">
                  {tSite("Your quote, prepared by PyColors.")}
                </h3>
                <p>
                  {tSite(
                    "After reviewing your brief, we prepare the scope, deliverables, timeline and itemized budget for your review.",
                  )}
                </p>
                <a
                  href={tSite.href("/request-a-quote/template")}
                  className="inline-flex min-h-11 items-center text-xs font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {tSite("See what a proposal includes")}
                </a>
              </section>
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
            </aside>
            <div className={framed.formCell}>
              <QuoteRequestForm initialService={initialService} />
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
