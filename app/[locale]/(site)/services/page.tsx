import type { Metadata } from "next";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Component,
  FileText,
  Layers3,
  PanelsTopLeft,
  Users,
  Workflow,
} from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import { productStudio } from "@/lib/showcase/product-studio";
import { CUSTOM_SOFTWARE_SERVICE } from "@/lib/products/project-services";
import { STARTER_PRO_SERVICES } from "@/lib/products/starter-pro-services";
import { StarterSourceDocs } from "@/components/starters/starter-source-docs";
import frame from "@/components/marketing/framed-page.module.css";
import styles from "./services-framed.module.css";

const metadata: Metadata = {
  title: "Client portals & custom business software · PyColors",
  description:
    "Client portals, internal tools, document automation and custom SaaS applications for service businesses. Define your scope with PyColors, from the first brief to handover.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    url: "/services",
    images: ["/seo/og-main.png"],
  },
};

const useCases = [
  {
    id: "client-portals",
    icon: Users,
    title: "Client portals & activity tracking",
    description:
      "Give your clients and team one place to follow requests, share documents and approve the next step.",
    features: [
      "Client files, projects and shared documents",
      "Requests, comments and approval steps",
      "Client access and team permissions",
    ],
  },
  {
    id: "internal-tools",
    icon: PanelsTopLeft,
    title: "Internal tools & dashboards",
    description:
      "Bring operational information and daily actions into a workspace your team can rely on.",
    features: [
      "Activity tracking, assignments and planning",
      "Business indicators and useful reports",
      "Connections to your existing data sources",
    ],
  },
  {
    id: "documents",
    icon: FileText,
    title: "Documents & automation",
    description:
      "Turn information into useful documents and a repeatable review process.",
    features: [
      "PDF generation, quotes and reports",
      "Data collection, review steps and validation",
      "Connections to your existing APIs",
    ],
  },
  {
    id: "saas",
    icon: Layers3,
    title: "Custom SaaS applications",
    description:
      "Turn a defined business problem into a first product your users can try and your team can develop further.",
    features: [
      "Accounts, workspaces and role-based journeys",
      "Subscriptions and agreed business workflows",
      "A first delivery with acceptance criteria",
    ],
  },
] as const;

const steps = [
  {
    title: "Understand the work",
    description:
      "Your users, current tools and first useful outcome shape the proposed scope.",
    output: "Your priorities and constraints",
    task: "Share the problem, users and existing tools.",
  },
  {
    title: "Agree on the delivery",
    description:
      "Screens, workflows, integrations, responsibilities and acceptance criteria are defined before development.",
    output: "A written proposal to approve",
    task: "Approve the scope, budget and acceptance criteria.",
  },
  {
    title: "Build and verify",
    description:
      "Review the agreed workflows in a shared environment, with recorded checks and consolidated feedback.",
    output: "A version to review together",
    task: "Try the agreed workflows and consolidate feedback.",
  },
  {
    title: "Hand over clearly",
    description:
      "Receive the agreed source, configuration notes, validation results and next steps for your team.",
    output: "Source, checks and operating notes",
    task: "Review the handover and agree on any follow-up.",
  },
] as const;

const commitments = [
  [
    "Direct collaboration",
    "Discuss your priorities directly with the person responsible for building your product.",
  ],
  [
    "A scope agreed before development",
    "Deliverables, budget, milestones and review criteria are set out in a written proposal.",
  ],
  [
    "A documented handover",
    "The proposal specifies the source, setup notes and follow-up your team will receive.",
  ],
] as const;

const foundations = [
  {
    icon: Component,
    href: "/ui",
    label: "PyColors UI",
    detail: "Explore the components behind the interface.",
  },
  {
    icon: Layers3,
    href: "/starters/pro",
    label: "Starter Pro",
    detail: "Inspect the SaaS foundation and its documented features.",
  },
  {
    icon: Workflow,
    href: productStudio.href,
    label: "Product studio",
    detail: "Follow a complete project, task and review workflow.",
  },
] as const;

const faq = [
  {
    question: "What happens after I share my project?",
    answer:
      "PyColors reviews your goals and existing tools with you. The scope, budget and delivery arrangements are then agreed in writing before development starts.",
  },
  {
    question: "Do I need a complete specification?",
    answer:
      "A clear problem and a few priority workflows are a useful starting point. Your brief provides the context for clarifying the scope, budget and delivery plan.",
  },
  {
    question: "Can you work with an existing application?",
    answer:
      "An initial review of the application, its constraints and the requested changes informs the proposal. The scope identifies what can be reused, what needs adapting and the boundaries of the work.",
  },
  {
    question: "Is Starter Pro required for every project?",
    answer:
      "The foundation depends on the project. If a Starter Pro licence is required, it is identified separately in the proposal, alongside development and third-party costs.",
  },
  {
    question: "What happens after delivery?",
    answer:
      "The proposal defines the handover and any included assistance. Hosting, ongoing operation, maintenance and future development are agreed separately when needed.",
  },
] as const;

function PortalIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={styles.mockCard}>
        {[72, 56, 64].map((width, index) => (
          <span key={width} className={styles.mockRow}>
            <span className={styles.mockAvatar} />
            <span className={styles.mockLine} style={{ width: `${width}%` }} />
            <span
              className={styles.mockPill}
              data-state={index === 0 ? "done" : "pending"}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

function DashboardIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={`${styles.mockCard} ${styles.mockChart}`}>
        {[40, 64, 52, 80, 68, 92, 74].map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  );
}

function DocumentIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={styles.mockDocument}>
        <span className={styles.mockLine} style={{ width: "48%" }} />
        <span className={styles.mockLine} style={{ width: "88%" }} />
        <span className={styles.mockLine} style={{ width: "76%" }} />
        <span className={styles.mockLine} style={{ width: "82%" }} />
        <span className={styles.mockStamp}>
          <Check className="size-4" />
        </span>
      </div>
    </div>
  );
}

function WorkspaceIllustration() {
  return (
    <div className={frame.illustration} aria-hidden="true">
      <div className={styles.mockWorkspace}>
        <span className={styles.mockSidebar} />
        <span className={styles.mockPanels}>
          <span />
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}

const illustrations = {
  "client-portals": PortalIllustration,
  "internal-tools": DashboardIllustration,
  documents: DocumentIllustration,
  saas: WorkspaceIllustration,
} as const;

export default function ServicesPage() {
  const tSite = useCopy();
  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${frame.page} ${frame.wide}`}
      data-resource-page="services"
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={styles.breadcrumb}>
              <MarketingBreadcrumb route="/services" />
            </div>
            <p className={frame.eyebrow}>{tSite("PyColors Services")}</p>
            <h1 className={`${frame.heroTitle} ${styles.heroTitle}`}>
              {tSite("Build the software your business needs.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "PyColors designs and develops client portals, internal tools and SaaS applications around your business workflows. Agree on the scope, review the software, then receive a documented handover.",
              )}
            </p>
            <div className={frame.heroActions}>
              <MarketingLinkButton>
                <Link href={CUSTOM_SOFTWARE_SERVICE.href}>
                  {tSite("Describe your project")}
                </Link>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <Link href="#use-cases">
                  {tSite("Find your use case")}
                  <ArrowDown aria-hidden="true" className="size-4" />
                </Link>
              </MarketingLinkButton>
            </div>
            <p className={styles.heroNote}>
              {tSite("A short brief is enough to start the conversation.")}
            </p>
          </header>

          <aside
            aria-labelledby="services-brief-title"
            className={`${frame.band} ${frame.overview} ${styles.overview}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <p className={frame.eyebrow}>
              <Workflow className="size-3.5" aria-hidden="true" />
              {tSite("From a business need to a useful tool")}
            </p>
            <h2 id="services-brief-title" className={frame.sectionTitle}>
              {tSite("A clear scope. A concrete delivery.")}
            </h2>
            <div className={styles.brief}>
              <div className={styles.briefBar} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <dl className={styles.briefColumns}>
                <div>
                  <dt>
                    <span aria-hidden="true">01</span>
                    {tSite("Your starting point")}
                  </dt>
                  <dd>
                    {tSite(
                      "The people, tasks and tools your application needs to bring together.",
                    )}
                  </dd>
                </div>
                <div>
                  <dt>
                    <span aria-hidden="true">02</span>
                    {tSite("The work to agree")}
                  </dt>
                  <dd>
                    {tSite(
                      "Screens, workflows and integrations, with a budget and acceptance criteria.",
                    )}
                  </dd>
                </div>
                <div>
                  <dt>
                    <span aria-hidden="true">03</span>
                    {tSite("The agreed handover")}
                  </dt>
                  <dd>
                    {tSite(
                      "Source code, setup notes and validation results, as specified in the proposal.",
                    )}
                  </dd>
                </div>
              </dl>
              <ol className={styles.stageTrack} aria-hidden="true">
                {steps.map((step, index) => (
                  <li key={step.title} data-active={index === 0 || undefined}>
                    <span>0{index + 1}</span>
                    {tSite(step.title)}
                  </li>
                ))}
              </ol>
              <div className={styles.briefFooter}>
                <Link href="#delivery" className={frame.textLink}>
                  {tSite("See the four delivery stages")}
                  <ArrowDown aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </div>
            <dl
              className={`${frame.principles} ${styles.principles}`}
              aria-label={tSite("Working with PyColors")}
            >
              {commitments.map(([title, detail]) => (
                <div key={title}>
                  <dt>{tSite(title)}</dt>
                  <dd>{tSite(detail)}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <section
            id="use-cases"
            tabIndex={-1}
            aria-labelledby="services-use-cases-title"
            className={frame.band}
          >
            <div className={styles.sectionIntro}>
              <p className={frame.eyebrow}>
                {tSite("Your business workflows")}
              </p>
              <h2
                id="services-use-cases-title"
                className={frame.sectionTitleLeft}
              >
                {tSite("Different businesses. Purpose-built workflows.")}
              </h2>
              <p className={frame.cellText}>
                {tSite(
                  "Examples of projects to scope around your activity. Features, integrations and delivery boundaries are agreed in the proposal.",
                )}
              </p>
            </div>
            <div className={frame.capabilityGrid}>
              {useCases.map(
                ({ id, icon: Icon, title, description, features }) => {
                  const Illustration = illustrations[id];
                  return (
                    <article
                      key={id}
                      aria-labelledby={`use-case-${id}`}
                      className={frame.capability}
                    >
                      <p className={frame.cellLabel}>
                        <Icon aria-hidden="true" className="size-4" />
                      </p>
                      <h3 id={`use-case-${id}`} className={styles.caseTitle}>
                        {tSite(title)}
                      </h3>
                      <p className={frame.cellText}>{tSite(description)}</p>
                      <ul className={styles.featureList}>
                        {features.map((feature) => (
                          <li key={feature}>
                            <Check aria-hidden="true" className="size-3.5" />
                            {tSite(feature)}
                          </li>
                        ))}
                      </ul>
                      <Illustration />
                    </article>
                  );
                },
              )}
            </div>
            <p className={`${frame.note} ${styles.bandNote}`}>
              {tSite(
                "For agencies, service firms, training teams and sports businesses. Websites and template adaptations can be scoped alongside the product when needed.",
              )}
            </p>
          </section>

          <section
            id="approach"
            tabIndex={-1}
            aria-labelledby="services-approach-title"
            className={`${frame.band} ${frame.padded}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={styles.approachHeader}>
              <div>
                <p className={frame.eyebrow}>
                  {tSite("The PyColors approach")}
                </p>
                <h2
                  id="services-approach-title"
                  className={frame.sectionTitleLeft}
                >
                  {tSite("Explore the work behind PyColors.")}
                </h2>
              </div>
              <div>
                <p className={frame.cellText}>
                  {tSite(
                    "PyColors builds and maintains its own interface components, SaaS starter and reference application. Explore them to assess the design, workflows and documentation before discussing your project.",
                  )}
                </p>
                <Link
                  href={tSite.href("/request-a-quote/template")}
                  className={frame.textLink}
                >
                  {tSite("See what a proposal includes")}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </div>
            <div className={styles.foundations}>
              {foundations.map(({ icon: Icon, href, label, detail }) => (
                <Link href={href} key={href} className={styles.foundation}>
                  <Icon aria-hidden="true" className="size-6" />
                  <span className={styles.foundationLabel}>
                    {tSite(label)}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </span>
                  <span className={frame.cellText}>{tSite(detail)}</span>
                </Link>
              ))}
            </div>
          </section>

          <section
            id="source-foundations"
            tabIndex={-1}
            aria-labelledby="services-source-foundations-title"
            className={`${frame.band} ${styles.visualSection}`}
          >
            <div className={styles.approachHeader}>
              <div>
                <p className={frame.eyebrow}>{tSite("Source licences")}</p>
                <h2
                  id="services-source-foundations-title"
                  className={frame.sectionTitleLeft}
                >
                  {tSite("Choose the source for your project.")}
                </h2>
              </div>
              <p className={frame.cellText}>
                {tSite(
                  "Explore Web, Mobile and Fullstack source, then follow the setup guide for the foundation you choose.",
                )}
              </p>
            </div>
            <div className={styles.sourceDocs}>
              <StarterSourceDocs />
            </div>
            <div className={styles.sourceScope}>
              <p className={frame.note}>
                {tSite(
                  "Mobile includes a backend without the Web interface. Fullstack includes Web, Mobile and the shared API. These are source licences; implementation services and provider costs are separate.",
                )}
              </p>
              <Link
                href="/docs/starter-pro/implementation-support"
                className={frame.textLink}
              >
                {tSite("Review scope and support")}
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </section>

          <section
            id="delivery"
            tabIndex={-1}
            aria-labelledby="services-delivery-title"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={frame.split}>
              <div className={frame.splitIntro}>
                <p className={frame.eyebrow}>
                  {tSite("A practical delivery process")}
                </p>
                <h2 id="services-delivery-title">
                  {tSite("From your first brief to your team’s next step.")}
                </h2>
                <p>
                  {tSite(
                    "Four stages with a clear role for you at each step: share the need, approve the proposal, review the software and take over the agreed delivery.",
                  )}
                </p>
              </div>
              <ol className={frame.pathList}>
                {steps.map((step, index) => (
                  <li key={step.title} className={styles.step}>
                    <span className={styles.stepNumber} aria-hidden="true">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className={frame.leadText}>
                        <strong>{tSite(step.title)}.</strong>{" "}
                        {tSite(step.description)}
                      </h3>
                      <dl className={styles.stepMeta}>
                        <div>
                          <dt>{tSite("Your part")}</dt>
                          <dd>{tSite(step.task)}</dd>
                        </div>
                        <div>
                          <dt>{tSite("What you receive")}</dt>
                          <dd>{tSite(step.output)}</dd>
                        </div>
                      </dl>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className={`${frame.ctaBand} ${styles.evidence}`}>
              <div>
                <p className={frame.ctaEyebrow}>
                  <FileText aria-hidden="true" className="size-3.5" />
                  {tSite("View example delivery")}
                </p>
                <h3 className={frame.leadText}>
                  <strong>{tSite("Know what will be handed over.")}</strong>{" "}
                  {tSite(
                    "Review an example of scope, environment notes, acceptance checks and a documented handover.",
                  )}
                </h3>
              </div>
              <div className={frame.ctaActions}>
                <MarketingLinkButton variant="outline">
                  <Link href="/starters/pro/implementation-example">
                    {tSite("View example delivery")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </MarketingLinkButton>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="services-engagements-title"
            className={`${frame.band} ${styles.visualSection}`}
          >
            <div className={styles.approachHeader}>
              <div>
                <p className={frame.eyebrow}>
                  {tSite("Ways to work together")}
                </p>
                <h2
                  id="services-engagements-title"
                  className={frame.sectionTitleLeft}
                >
                  {tSite("Choose the right scope for your next step.")}
                </h2>
              </div>
              <p className={frame.cellText}>
                {tSite(
                  "A custom product starts with its own scope and proposal. Focused engagements are also available for projects built on Starter Pro.",
                )}
              </p>
            </div>
            <article
              aria-labelledby="services-custom-title"
              className={styles.customEngagement}
            >
              <div>
                <p className={frame.cellLabel}>
                  {tSite("Custom product development")}
                </p>
                <h3 id="services-custom-title">
                  {tSite(CUSTOM_SOFTWARE_SERVICE.title)}
                </h3>
                <p className={frame.cellText}>
                  {tSite(CUSTOM_SOFTWARE_SERVICE.description)}
                </p>
              </div>
              <div className={styles.customAction}>
                <span>{tSite("Price agreed after scoping")}</span>
                <MarketingLinkButton>
                  <Link href={CUSTOM_SOFTWARE_SERVICE.href}>
                    {tSite(CUSTOM_SOFTWARE_SERVICE.action)}
                  </Link>
                </MarketingLinkButton>
              </div>
            </article>
            <p className={`${frame.cellLabel} ${styles.focusedLabel}`}>
              {tSite("Focused Starter Pro engagements")}
            </p>
            <div className={styles.engagements}>
              {Object.values(STARTER_PRO_SERVICES).map((service) => (
                <article
                  key={service.id}
                  aria-labelledby={`engagement-${service.id}`}
                  className={styles.engagement}
                >
                  <h3 id={`engagement-${service.id}`}>
                    {tSite(service.title)}
                  </h3>
                  <strong className={styles.price}>
                    {tSite(service.priceLabel)}
                  </strong>
                  <p className={frame.cellText}>{tSite(service.description)}</p>
                  <p className={styles.deliverable}>
                    {tSite(service.deliverable)}
                  </p>
                  <MarketingLinkButton variant="outline">
                    <Link href={service.href}>{tSite(service.action)}</Link>
                  </MarketingLinkButton>
                </article>
              ))}
            </div>
            <p className={`${frame.note} ${styles.engagementNote}`}>
              <span>
                {tSite(
                  "Starting fees apply to the scoped engagements above. Development, any source licence and third-party costs are itemized in your proposal.",
                )}{" "}
                <Link
                  href="/docs/starter-pro/implementation-support"
                  className={styles.inlineLink}
                >
                  {tSite("Review scope and support")}
                </Link>
                .
              </span>
            </p>
          </section>

          <section
            aria-labelledby="services-faq-title"
            className={`${frame.band} ${frame.faq}`}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="services-faq-title" className={frame.faqTitle}>
                {tSite("Before getting started.")}
              </h2>
              <p className={`${frame.cellText} ${styles.faqDescription}`}>
                {tSite(
                  "A few useful details about scope, foundations and follow-up.",
                )}
              </p>
            </div>
            <div className={frame.faqList}>
              {faq.map(({ question, answer }) => (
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
            aria-labelledby="services-next-step-title"
            className={`${frame.band} ${frame.finalCta}`}
          >
            <div className={frame.finalPrimary}>
              <p className={frame.ctaEyebrow}>{tSite("Your next step")}</p>
              <h2 id="services-next-step-title" className={frame.leadText}>
                <strong>
                  {tSite("Your next project starts with a conversation.")}
                </strong>{" "}
                {tSite(
                  "Describe the future users, the problem and a useful first version. A short brief opens the discussion about the next step.",
                )}
              </h2>
              <div className={frame.heroActions}>
                <MarketingLinkButton>
                  <Link href={CUSTOM_SOFTWARE_SERVICE.href}>
                    {tSite("Describe your project")}
                  </Link>
                </MarketingLinkButton>
              </div>
            </div>
            <div className={frame.finalSecondary}>
              <Link href="#delivery" className={frame.textLink}>
                {tSite("See the four delivery stages")}
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
              <p className={frame.contactNote}>
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                {tSite("A question about the right starting point?")}{" "}
                <Link href="/contact" className={frame.textLink}>
                  {tSite("Contact PyColors")}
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
  return localizePageMetadata(metadata, "/services", locale);
}
