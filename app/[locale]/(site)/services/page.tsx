import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  FileText,
  Layers3,
  PanelsTopLeft,
  Users,
} from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { MarketingFaq, MarketingFaqSection } from "@/components/marketing/faq";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { productStudio } from "@/lib/showcase/product-studio";
import { CUSTOM_SOFTWARE_SERVICE } from "@/lib/products/project-services";
import { STARTER_PRO_SERVICES } from "@/lib/products/starter-pro-services";
import { StarterSourceDocs } from "@/components/starters/starter-source-docs";
import styles from "./services.module.css";
import resourceStyles from "@/components/marketing/resource-editorial.module.css";
import heroSurface from "@/components/marketing/hero-surface.module.css";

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
    artwork: "/images/starters/pro/concepts/connected-workspace-test-v1.png",
    tone: "neutral",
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
    artwork: "/images/starters/pro/concepts/workflow-path-test-v1.png",
    tone: "cobalt",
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
    artwork: "/images/starters/pro/concepts/delivery-case-test-v1.png",
    tone: "gold",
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
    artwork: "/images/starters/pro/concepts/source-stack-test-v1.png",
    tone: "neutral",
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
    href: "/ui",
    label: "PyColors UI",
    detail: "Explore the components behind the interface.",
  },
  {
    href: "/starters/pro",
    label: "Starter Pro",
    detail: "Inspect the SaaS foundation and its documented features.",
  },
  {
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

export default function ServicesPage() {
  const tSite = useCopy();
  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${styles.page} ${resourceStyles.page}`}
      data-resource-page="services"
    >
      <Container
        className={`marketing-page-intro ${styles.heroContainer} ${heroSurface.surface}`}
        data-hero-surface="diffuse"
      >
        <MarketingBreadcrumb route="/services" />
        <div className={styles.hero} data-graphite-split>
          <PageHero
            data-graphite-ink
            className={`${styles.heroCopy} ${resourceStyles.hero}`}
            variant="compact"
            align="center"
            contentClassName="mx-0"
            badges={[{ label: "PyColors Services" }]}
            title={tSite("Build the software your business needs.")}
            titleAccent={tSite("the software")}
            titleTone="blue"
            description={tSite(
              "PyColors designs and develops client portals, internal tools and SaaS applications around your business workflows. Agree on the scope, review the software, then receive a documented handover.",
            )}
            actions={
              <MarketingActionGroup align="center">
                <MarketingLinkButton>
                  <Link href={CUSTOM_SOFTWARE_SERVICE.href}>
                    {tSite("Describe your project")}
                  </Link>
                </MarketingLinkButton>
                <Link href="#use-cases" className={styles.secondaryAction}>
                  {tSite("Find your use case")}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </MarketingActionGroup>
            }
            extra={
              <p className={styles.heroNote}>
                {tSite("A short brief is enough to start the conversation.")}
              </p>
            }
          />
          <aside
            data-graphite-panel
            data-resource-tone="plain"
            className={`${styles.serviceBrief} ${resourceStyles.panel}`}
            aria-labelledby="services-brief-title"
          >
            <p className={styles.eyebrow}>
              {tSite("From a business need to a useful tool")}
            </p>
            <h2 id="services-brief-title">
              {tSite("A clear scope. A concrete delivery.")}
            </h2>
            <dl>
              <div>
                <dt>{tSite("Your starting point")}</dt>
                <dd>
                  {tSite(
                    "The people, tasks and tools your application needs to bring together.",
                  )}
                </dd>
              </div>
              <div>
                <dt>{tSite("The work to agree")}</dt>
                <dd>
                  {tSite(
                    "Screens, workflows and integrations, with a budget and acceptance criteria.",
                  )}
                </dd>
              </div>
              <div>
                <dt>{tSite("The agreed handover")}</dt>
                <dd>
                  {tSite(
                    "Source code, setup notes and validation results, as specified in the proposal.",
                  )}
                </dd>
              </div>
            </dl>
            <Link href="#delivery" className={styles.textLink}>
              {tSite("See the four delivery stages")}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </aside>
        </div>
        <dl
          className={styles.commitments}
          aria-label={tSite("Working with PyColors")}
        >
          {commitments.map(([title, detail], index) => (
            <div key={title}>
              <dt>
                <span aria-hidden="true">0{index + 1}</span>
                {tSite(title)}
              </dt>
              <dd>{tSite(detail)}</dd>
            </div>
          ))}
        </dl>
      </Container>

      <Container>
        <MarketingSectionShell
          id="use-cases"
          width="full"
          divider="pattern"
          aria-labelledby="services-use-cases-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="services-use-cases-title"
            align="center"
            eyebrow={tSite("Your business workflows")}
            title={tSite("Different businesses. Purpose-built workflows.")}
            description={tSite(
              "Examples of projects to scope around your activity. Features, integrations and delivery boundaries are agreed in the proposal.",
            )}
          />
          <div className={styles.caseGrid}>
            {useCases.map(
              (
                { id, icon: Icon, title, description, features, artwork, tone },
                index,
              ) => (
                <article
                  key={id}
                  className={`${styles.caseCard} ${resourceStyles.panel}`}
                  data-tone={tone}
                  data-resource-tone={
                    (["blue", "mint", "lilac", "plain"] as const)[index % 4]
                  }
                >
                  <div className={styles.caseTop}>
                    <Icon aria-hidden="true" className="size-5" />
                    <span aria-hidden="true">0{index + 1}</span>
                  </div>
                  <div className={styles.caseContent}>
                    <div className={styles.caseIntro}>
                      <h3>{tSite(title)}</h3>
                      <p>{tSite(description)}</p>
                    </div>
                    <div className={styles.caseArt} aria-hidden="true">
                      <Image
                        src={artwork}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 560px, (min-width: 640px) 44vw, 88vw"
                      />
                    </div>
                    <ul>
                      {features.map((feature) => (
                        <li key={feature}>
                          <Check data-resource-check aria-hidden="true" />
                          {tSite(feature)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ),
            )}
          </div>
          <p className={styles.scopeNote}>
            {tSite(
              "For agencies, service firms, training teams and sports businesses. Websites and template adaptations can be scoped alongside the product when needed.",
            )}
          </p>
        </MarketingSectionShell>

        <MarketingSectionShell
          id="approach"
          width="full"
          className={styles.approachChapter}
          aria-labelledby="services-approach-title"
        >
          <div
            data-resource-tone="mint"
            className={`${styles.approach} ${resourceStyles.panel}`}
          >
            <div>
              <p className={styles.eyebrow}>{tSite("The PyColors approach")}</p>
              <h2 id="services-approach-title">
                {tSite("Explore the work behind PyColors.")}
              </h2>
              <p>
                {tSite(
                  "PyColors builds and maintains its own interface components, SaaS starter and reference application. Explore them to assess the design, workflows and documentation before discussing your project.",
                )}
              </p>
              <Link
                href={tSite.href("/request-a-quote/template")}
                className={styles.textLink}
              >
                {tSite("See what a proposal includes")}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
            <div className={styles.foundationLinks}>
              {foundations.map((foundation) => (
                <Link
                  href={foundation.href}
                  key={foundation.href}
                  className={resourceStyles.panel}
                >
                  <div>
                    <h3>{tSite(foundation.label)}</h3>
                    <p>{tSite(foundation.detail)}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              ))}
            </div>
          </div>
        </MarketingSectionShell>

        <MarketingSectionShell
          id="source-foundations"
          width="full"
          className={styles.sourceChapter}
          aria-labelledby="services-source-foundations-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="services-source-foundations-title"
            align="center"
            eyebrow={tSite("Source licences")}
            title={tSite("Choose the source for your project.")}
            description={tSite(
              "Explore Web, Mobile and Fullstack source, then follow the setup guide for the foundation you choose.",
            )}
          />
          <StarterSourceDocs />
          <div className={styles.sourceScope}>
            <p className={styles.scopeNote}>
              {tSite(
                "Mobile includes a backend without the Web interface. Fullstack includes Web, Mobile and the shared API. These are source licences; implementation services and provider costs are separate.",
              )}
            </p>
            <Link
              href="/docs/starter-pro/implementation-support"
              className={styles.textLink}
            >
              {tSite("Review scope and support")}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </MarketingSectionShell>

        <MarketingSectionShell
          id="delivery"
          className={`${styles.deliveryChapter} ${resourceStyles.panel} ${resourceStyles.ink}`}
          width="full"
          aria-labelledby="services-delivery-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="services-delivery-title"
            align="center"
            eyebrow={tSite("A practical delivery process")}
            title={tSite("From your first brief to your team’s next step.")}
            description={tSite(
              "Four stages with a clear role for you at each step: share the need, approve the proposal, review the software and take over the agreed delivery.",
            )}
          />
          <ol className={styles.steps}>
            {steps.map((step, index) => (
              <li key={step.title} className={resourceStyles.panel}>
                <span className={styles.stepNumber} aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{tSite(step.title)}</h3>
                <p>{tSite(step.description)}</p>
                <div className={styles.stepRole}>
                  <span>{tSite("Your part")}</span>
                  <p>{tSite(step.task)}</p>
                </div>
                <div className={styles.stepOutput}>
                  <span>{tSite("What you receive")}</span>
                  <strong>{tSite(step.output)}</strong>
                </div>
              </li>
            ))}
          </ol>
          <div className={`${styles.deliveryEvidence} ${resourceStyles.panel}`}>
            <FileText aria-hidden="true" className="size-5" />
            <div>
              <h3>{tSite("Know what will be handed over.")}</h3>
              <p>
                {tSite(
                  "Review an example of scope, environment notes, acceptance checks and a documented handover.",
                )}
              </p>
            </div>
            <Link
              href="/starters/pro/implementation-example"
              className={`${styles.textLink} ${styles.evidenceAction}`}
            >
              {tSite("View example delivery")}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </MarketingSectionShell>

        <MarketingSectionShell
          width="full"
          aria-labelledby="services-engagements-title"
        >
          <MarketingSectionHeader
            className={resourceStyles.heading}
            titleId="services-engagements-title"
            align="center"
            eyebrow={tSite("Ways to work together")}
            title={tSite("Choose the right scope for your next step.")}
            description={tSite(
              "A custom product starts with its own scope and proposal. Focused engagements are also available for projects built on Starter Pro.",
            )}
          />
          <article
            data-resource-tone="blue"
            className={`${styles.customEngagement} ${resourceStyles.panel}`}
          >
            <div className={styles.customIntro}>
              <p className={styles.eyebrow}>
                {tSite("Custom product development")}
              </p>
              <h3>{tSite(CUSTOM_SOFTWARE_SERVICE.title)}</h3>
              <p>{tSite(CUSTOM_SOFTWARE_SERVICE.description)}</p>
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
          <p className={styles.focusedLabel}>
            {tSite("Focused Starter Pro engagements")}
          </p>
          <div className={styles.engagements}>
            {Object.values(STARTER_PRO_SERVICES).map((service) => (
              <article
                key={service.id}
                className={`${styles.engagement} ${resourceStyles.panel}`}
              >
                <h3>{tSite(service.title)}</h3>
                <strong>{tSite(service.priceLabel)}</strong>
                <p>{tSite(service.description)}</p>
                <p className={styles.deliverable}>
                  {tSite(service.deliverable)}
                </p>
                <MarketingLinkButton variant="outline">
                  <Link href={service.href}>{tSite(service.action)}</Link>
                </MarketingLinkButton>
              </article>
            ))}
          </div>
          <p className={styles.scopeNote}>
            {tSite(
              "Starting fees apply to the scoped engagements above. Development, any source licence and third-party costs are itemized in your proposal.",
            )}{" "}
            <Link href="/docs/starter-pro/implementation-support">
              {tSite("Review scope and support")}
            </Link>
            .
          </p>
        </MarketingSectionShell>

        <MarketingFaqSection width="full" aria-labelledby="services-faq-title">
          <MarketingFaq
            titleId="services-faq-title"
            title={tSite("Before getting started.")}
            description={tSite(
              "A few useful details about scope, foundations and follow-up.",
            )}
            items={faq.map((item) => ({
              question: tSite(item.question),
              answer: tSite(item.answer),
            }))}
          />
        </MarketingFaqSection>

        <MarketingSectionShell
          width="full"
          aria-labelledby="services-next-step-title"
        >
          <div
            data-resource-tone="ink"
            className={`${styles.closing} ${resourceStyles.panel}`}
          >
            <div>
              <p className={styles.eyebrow}>{tSite("Your next step")}</p>
              <h2 id="services-next-step-title">
                {tSite("Your next project starts with a conversation.")}
              </h2>
              <p>
                {tSite(
                  "Describe the future users, the problem and a useful first version. A short brief opens the discussion about the next step.",
                )}
              </p>
            </div>
            <MarketingLinkButton>
              <Link href={CUSTOM_SOFTWARE_SERVICE.href}>
                {tSite("Describe your project")}
              </Link>
            </MarketingLinkButton>
          </div>
        </MarketingSectionShell>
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
