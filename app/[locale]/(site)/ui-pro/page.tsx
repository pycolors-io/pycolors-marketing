import type { Metadata } from "next";
import Image from "next/image";
import { Badge, cn } from "@pycolors/ui";
import {
  AppWindow,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Braces,
  ChevronDown,
  Component,
  LayoutTemplate,
  ListChecks,
} from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import { PageHero } from "@/components/marketing/page-hero";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { getCopy } from "@/lib/i18n/server-copy";
import { highlightTsx } from "@/lib/highlight-tsx";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import {
  ProjectsAnchor,
  ProjectsLink,
} from "@/components/ui-pro/projects-events";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";
import { ProjectsCatalog } from "./projects-catalog";
import { WorkspaceFlow } from "./workspace-flow";
import {
  projectsCatalogProduct,
  projectsCompositions,
  projectsGuideHref,
  projectsPackHref,
  projectsPricingHref,
  projectsScreenshot,
} from "@/lib/products/projects-catalog";
import { projectsPreviewBadges } from "./projects-preview-badges";
import styles from "./ui-pro.module.css";
import framed from "./ui-pro-framed.module.css";
import { version } from "../../../../../../packages/ui-pro/delivery/VERSION.json";

const title = "PyColors UI Pro";
const description =
  "Try the PyColors UI Pro Projects demo and explore the source licence for its React workspace.";
const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: "website",
    title,
    description,
    images: ["/seo/og-main.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/seo/twitter-main.png"],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return localizePageMetadata(metadata, "/ui-pro", (await params).locale);
}

const productLinks = [
  { href: "#preview", label: "Interactive demo", action: "demo" },
  { href: "#components", label: "Projects workflows", action: null },
  { href: "#code", label: "Pack contents", action: "code" },
  { href: "#integration", label: "Integration", action: "integration" },
] as const;

const integrationExample = `<ProjectWorkspace
  state={{ kind: "ready", projects: rows }}
  pagination={{ query, pageSize, totalResults, onQueryChange }}
  onCreate={createProject}
  onUpdate={updateProject}
  onRetry={reloadProjects}
/>`;

const walkthrough = [
  {
    title: "Move a project",
    instruction:
      "On the board, choose a new status for a card and confirm the move.",
  },
  {
    title: "Inspect the change",
    instruction:
      "Open Activity in the same demo. Expand the newest event to see the previous and new statuses.",
  },
  {
    title: "Check the filtered list",
    instruction:
      "Open Overview and select the new status. The directory opens with that filter applied.",
  },
] as const;

const integrationFacts = [
  {
    title: "Project records",
    detail:
      "Provide a stable ID, name and status for each project. Add an owner or description when available.",
  },
  {
    title: "Local or server pagination",
    detail:
      "Pass the full collection for local filtering. For server results, supply one page and the total matching count. The workspace keeps your row order and requests changes through onQueryChange.",
  },
  {
    title: "Saving changes",
    detail:
      "Connect creation and editing to your authorized write operations. When a save succeeds, update the records you pass back to the workspace.",
  },
] as const;

const ecosystem = [
  {
    name: "PyColors UI",
    product: "ui",
    href: "/ui",
    icon: Component,
    description:
      "Build your own screens with buttons, tables and dialogs from the public React package.",
  },
  {
    name: "Blocks",
    product: "blocks",
    href: "/blocks",
    icon: Blocks,
    description:
      "Find a sign-in form or a data table. The catalog labels free source and licensed Pro compositions.",
  },
  {
    name: "Starter Pro",
    product: "starter-pro",
    href: "/starters/pro",
    icon: AppWindow,
    description:
      "Start a new app with the Web, Mobile or Fullstack edition. UI Pro has a separate licence.",
  },
  {
    name: "Templates",
    product: "templates",
    href: "/templates",
    icon: LayoutTemplate,
    description:
      "Build a marketing site with NA-AI Landing and customize its product and pricing sections.",
  },
] as const;

const questions = [
  {
    question: "Where can I buy Projects?",
    answer:
      "Check the Projects offer on the pricing page for current availability.",
    links: [{ href: projectsPricingHref, label: "Pricing" }],
  },
  {
    question: "Is UI Pro included in Starter Pro?",
    answer: "Projects is a separate source licence from Starter Pro.",
  },
  {
    question: "What does this preview include?",
    answer:
      "Plan milestones on the roadmap, review assignments by owner and move projects through Kanban. The pack also includes a directory, project details, an editor, saved views, activity and an overview.",
  },
  {
    question: "Which compositions can I integrate individually?",
    answer:
      "The roadmap, allocation matrix, Kanban board, activity feed and overview each have their own export. Use ProjectWorkspace for the directory, project details, editor and saved views.",
    links: [
      { href: projectsGuideHref, label: "Read the Projects integration guide" },
    ],
  },
  {
    question: "How do Blocks and UI Pro fit together?",
    answer:
      "Blocks is the catalogue for both free compositions and UI Pro. Free entries offer public source. Projects brings a connected workflow and licensed source for integration into an existing React web application.",
  },
  {
    question: "What does the Projects licence include?",
    answer:
      "Projects costs €99 excluding tax, paid once for one developer. It includes 12 months of eligible updates. You keep access to the versions covered by your licence.",
  },
] as const;

export default async function UiProPage() {
  const t = await getCopy();
  const demoOrigin = projectsDemoOrigin(
    process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN,
  );
  const screenshot = (file: string) => projectsScreenshot(file, t.locale);
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "focus:outline-none",
        frame.page,
        frame.medium,
        framed.page,
      )}
    >
      <Container>
        <div className={frame.frame}>
          <section
            className={framed.heroRegion}
            aria-label={projectsCatalogProduct.range}
          >
            <div className={frame.hero} data-graphite-dark-hero>
              <div className={frame.breadcrumb}>
                <MarketingBreadcrumb route="/ui-pro" />
              </div>
              <PageHero
                variant="compact"
                align="center"
                className={framed.pageHero}
                badges={[
                  ...projectsPreviewBadges,
                  { label: projectsCatalogProduct.packLabel },
                ]}
                title={
                  <>
                    {t("Build your")}{" "}
                    <span data-graphite-mark="violet">
                      {t("project workspace")}
                    </span>{" "}
                    <span className={styles.heroSignature}>
                      {t("with PyColors UI Pro.")}
                    </span>
                  </>
                }
                description={
                  demoOrigin
                    ? t(
                        "Move cards on the Kanban, inspect assignments by owner and track milestones on the roadmap.",
                      )
                    : t(
                        "Explore {count} React compositions for managing projects, from a Kanban board to a milestone roadmap and an allocation matrix.",
                        { count: projectsCompositions.length },
                      )
                }
                extraClassName={styles.studioGuide}
                extra={
                  <ProjectsLink
                    action="integration"
                    href={projectsGuideHref}
                    prefetch={false}
                  >
                    <Braces aria-hidden="true" />
                    <code>ProjectWorkspace</code>
                    <span>{t("Integration guide")}</span>
                    <ArrowRight aria-hidden="true" />
                  </ProjectsLink>
                }
              />
              <div className={frame.heroActions} data-hero-actions>
                <MarketingLinkButton>
                  <Link
                    href={projectsPackHref}
                    data-catalog-action="product"
                    data-catalog-product="projects"
                  >
                    {t("Explore the Projects pack")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </MarketingLinkButton>
                <MarketingLinkButton variant="outline">
                  <Link href={projectsPricingHref}>
                    {t("View Projects pricing")}
                  </Link>
                </MarketingLinkButton>
                <MarketingLinkButton variant="outline">
                  <a href="#components">
                    {t("{count} compositions", {
                      count: projectsCompositions.length,
                    })}
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </a>
                </MarketingLinkButton>
              </div>
            </div>
            <section
              id="preview"
              aria-label={t("Interactive demo")}
              className={cn(frame.band, framed.demo)}
            >
              <span className={frame.cross} aria-hidden="true" />
              <ProjectsExperience
                priority
                view="board"
                demoOrigin={demoOrigin}
                version={version}
                fallback={
                  <picture className={styles.boardPoster}>
                    <source
                      media="(max-width: 39.99rem)"
                      srcSet={screenshot("project-board-mobile")}
                      width={390}
                      height={570}
                    />
                    <Image
                      unoptimized
                      src={screenshot("project-board")}
                      width={1440}
                      height={900}
                      loading="eager"
                      fetchPriority="high"
                      alt={t(
                        "Projects Kanban board with status columns and controls for moving cards.",
                      )}
                    />
                  </picture>
                }
              />
              {demoOrigin && (
                <details className={styles.walkthrough}>
                  <summary>
                    <ListChecks aria-hidden="true" />
                    {t("Try the connected workflow")}
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <div className={styles.walkthroughBody}>
                    <ol>
                      {walkthrough.map(({ title, instruction }) => (
                        <li key={title}>
                          <strong>{t(title)}</strong>
                          <p>{t(instruction)}</p>
                        </li>
                      ))}
                    </ol>
                    <p className={styles.demoData}>
                      {t(
                        "Reloading this workspace restores the sample projects and activity. Named views stay in this browser when local storage is available. Reset demo clears them.",
                      )}
                    </p>
                  </div>
                </details>
              )}
            </section>
          </section>
          <nav
            className={cn(styles.productNav, framed.productNav)}
            aria-label={t("On this page")}
          >
            {productLinks.map(({ href, label, action }) =>
              action ? (
                <ProjectsAnchor key={href} href={href} action={action}>
                  {t(label)}
                </ProjectsAnchor>
              ) : (
                <a key={href} href={href}>
                  {t(label)}
                </a>
              ),
            )}
          </nav>
          <section
            id="components"
            aria-labelledby="components-title"
            className={cn(
              frame.band,
              framed.visualSection,
              styles.components,
              framed.section,
            )}
          >
            <MarketingSectionHeader
              align="left"
              titleId="components-title"
              className={framed.sectionHeader}
              title={t("Projects pack compositions")}
              action={
                <MarketingLinkButton variant="outline">
                  <Link
                    href="/blocks#block-catalog"
                    data-catalog-action="product"
                    data-catalog-product="blocks"
                  >
                    {t("Browse Free and Pro Blocks")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </MarketingLinkButton>
              }
              description={
                demoOrigin
                  ? t(
                      "Browse by task, try a composition with sample data, then open its reference for integration details.",
                    )
                  : t(
                      "Browse by task and open each composition’s reference for its preview, behavior and integration details.",
                    )
              }
            />
            <ProjectsCatalog demoOrigin={demoOrigin} />
          </section>
          <section
            id="integration"
            aria-labelledby="integration-title"
            className={cn(
              frame.band,
              frame.padded,
              styles.integrationSection,
              framed.section,
            )}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={cn(styles.integration, framed.integration)}>
              <div className={styles.integrationHeading}>
                <MarketingSectionHeader
                  align="left"
                  titleId="integration-title"
                  className={framed.sectionHeader}
                  title={t("Connect Projects to your React app")}
                  description={t(
                    "The Projects archive includes the TypeScript source, a sample app and a standalone demo. Your application supplies the data, permissions and persistence.",
                  )}
                />
                <ul className={styles.stack} aria-label={t("Pack environment")}>
                  <li>{t("Preview version {value0}", { value0: version })}</li>
                  <li>React 19</li>
                  <li>TypeScript</li>
                  <li>Tailwind CSS 4</li>
                </ul>
              </div>
              <WorkspaceFlow />
              <div className={styles.integrationBody}>
                <dl className={styles.integrationFacts}>
                  {integrationFacts.map(({ title, detail }) => (
                    <div key={title}>
                      <dt>{t(title)}</dt>
                      <dd>{t(detail)}</dd>
                    </div>
                  ))}
                </dl>
                <figure
                  className={`marketing-code-example ${styles.codeExample}`}
                >
                  <figcaption>
                    <Braces aria-hidden="true" />
                    {t("Workspace with a server-paginated list")}
                  </figcaption>
                  {await highlightTsx(integrationExample)}
                </figure>
              </div>
              <ul className={styles.integrationResources}>
                <li>
                  <ProjectsLink action="integration" href={projectsGuideHref}>
                    {t("Read the Projects integration guide")}{" "}
                    <ArrowUpRight aria-hidden="true" />
                  </ProjectsLink>
                </li>
                <li>
                  <ProjectsLink
                    action="public_block"
                    href="/docs/blocks/data/data-table"
                  >
                    {t("Inspect the public Data table Block")}{" "}
                    <ArrowUpRight aria-hidden="true" />
                  </ProjectsLink>
                </li>
                <li>
                  <Link href="/tools/theme-builder">
                    {t("Try the Theme Builder")}{" "}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </section>
          <section
            id="ecosystem"
            aria-labelledby="ecosystem-title"
            className={cn(
              frame.band,
              framed.visualSection,
              styles.ecosystemSection,
              framed.section,
            )}
          >
            <MarketingSectionHeader
              align="left"
              titleId="ecosystem-title"
              className={framed.sectionHeader}
              title={t("Where UI Pro fits in PyColors.")}
            />
            <div className={styles.ecosystem}>
              <article className={styles.featuredPack}>
                <div className={styles.featuredCopy}>
                  <div className={styles.featuredMeta}>
                    <span>{projectsCatalogProduct.range}</span>
                    <Badge
                      variant="outline"
                      size="sm"
                      className={styles.previewStatus}
                    >
                      {t("Source licence")}
                    </Badge>
                  </div>
                  <h3>{t(projectsCatalogProduct.packLabel)}</h3>
                  <p>
                    {t(
                      "Track milestones, review assignments and move projects through Kanban with {count} React compositions. Your app supplies the data and permissions.",
                      { count: projectsCompositions.length },
                    )}
                  </p>
                  <MarketingLinkButton variant="outline">
                    <Link
                      href={projectsPackHref}
                      data-catalog-action="product"
                      data-catalog-product="projects"
                    >
                      {t("Explore the Projects pack")}{" "}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </MarketingLinkButton>
                </div>
                <div className={styles.ecosystemStage}>
                  {(["light", "dark"] as const).map((theme) => (
                    <Image
                      key={theme}
                      className={
                        theme === "light" ? "dark:hidden" : "hidden dark:block"
                      }
                      src={screenshot(
                        theme === "light"
                          ? "ecosystem-roadmap"
                          : "ecosystem-roadmap-dark",
                      )}
                      alt={t(
                        "Fourth-quarter roadmap showing the two Atlas design system milestones.",
                      )}
                      width={1280}
                      height={584}
                      unoptimized
                      loading="lazy"
                    />
                  ))}
                </div>
              </article>
              <ul className={styles.ecosystemChoices}>
                {ecosystem.map(
                  ({ name, product, href, icon: Icon, description }) => (
                    <li key={product}>
                      <Link
                        href={href}
                        data-catalog-action="product"
                        data-catalog-product={product}
                        aria-labelledby={`ecosystem-${product}`}
                        aria-describedby={`ecosystem-${product}-description`}
                      >
                        <Icon
                          aria-hidden="true"
                          className={styles.choiceIcon}
                        />
                        <h3 id={`ecosystem-${product}`}>{t(name)}</h3>
                        <p id={`ecosystem-${product}-description`}>
                          {t(description)}
                        </p>
                        <ArrowUpRight
                          aria-hidden="true"
                          className={styles.choiceArrow}
                        />
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </section>
          <section
            aria-labelledby="faq-title"
            className={cn(frame.band, frame.faq)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <p className={frame.eyebrow}>{t("FAQ")}</p>
              <h2 id="faq-title" className={cn(frame.faqTitle, "mt-4")}>
                {t("Questions about UI Pro")}
              </h2>
            </div>
            <div className={frame.faqList}>
              {questions.map((item) => (
                <details key={item.question} className={frame.faqItem}>
                  <summary>
                    {t(item.question)}
                    <ChevronDown
                      className={cn("size-4 shrink-0", frame.faqIcon)}
                      aria-hidden="true"
                    />
                  </summary>
                  <p>{t(item.answer)}</p>
                  {"links" in item ? (
                    <ul className={framed.faqLinks}>
                      {item.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className={frame.textLink}>
                            {t(link.label)}
                            <ArrowRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </details>
              ))}
            </div>
          </section>
          <section
            aria-labelledby="contact-title"
            className={cn(frame.band, frame.ctaBand)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="contact-title" className={framed.ctaTitle}>
                {t("Does your project need this kind of interface?")}
              </h2>
              <p className={frame.leadText}>
                {t(
                  "Tell us about your use case and the workflows you want to build.",
                )}
              </p>
            </div>
            <div className={frame.ctaActions}>
              <MarketingLinkButton>
                <ProjectsLink action="contact" href="/contact">
                  {t("Discuss my project")} <ArrowRight aria-hidden="true" />
                </ProjectsLink>
              </MarketingLinkButton>
            </div>
          </section>
        </div>
      </Container>
    </main>
  );
}
