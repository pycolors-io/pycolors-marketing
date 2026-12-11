import { CompositionThumbnail } from "../composition-thumbnail";
import type { Metadata } from "next";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import frame from "@/components/marketing/framed-page.module.css";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { PageHero } from "@/components/marketing/page-hero";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import { ProjectsCheckout } from "@/components/ui-pro/projects-checkout";
import { ProjectsPrice } from "@/components/ui-pro/projects-price";
import {
  ProjectsAnchor,
  ProjectsLink,
} from "@/components/ui-pro/projects-events";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { getCopy } from "@/lib/i18n/server-copy";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { projectsPackCompositions } from "@/lib/blocks/discovery";
import {
  projectsCompositionHref,
  projectsCompositionKindLabels,
  projectsGuideHref,
  projectsPackHref,
} from "@/lib/products/projects-catalog";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";
import { PRODUCT_COMPONENT_VERSIONS } from "@/lib/products/public-catalog.generated";
import { projectsPreviewBadges } from "../projects-preview-badges";
import styles from "../ui-pro.module.css";
import framed from "../ui-pro-framed.module.css";

const metadata: Metadata = {
  title: "Projects pack",
  description:
    "Explore the Projects pack for React: one workspace with a directory, Kanban board, activity feed and overview.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return localizePageMetadata(
    metadata,
    projectsPackHref,
    (await params).locale,
  );
}

export default async function ProjectsPackPage() {
  const t = await getCopy();
  const demoOrigin = projectsDemoOrigin(
    process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN,
  );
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
          <header className={frame.hero}>
            <div className={frame.breadcrumb}>
              <Breadcrumb
                items={[
                  { label: "Home", href: t.href("/") },
                  { label: "PyColors UI Pro", href: t.href("/ui-pro") },
                  { label: "Projects", href: t.href(projectsPackHref) },
                ]}
              />
            </div>
            <PageHero
              data-graphite-intro
              variant="compact"
              align="center"
              className={cn(styles.packHero, framed.pageHero)}
              badges={[...projectsPreviewBadges, { label: "Projects pack" }]}
              title={t("The Projects workspace")}
              titleAccent="Projects"
              description={t(
                "Find and edit records in the directory, move them in Kanban, follow changes in Activity, and jump back into a filtered list from Overview.",
              )}
              actions={
                <div className="grid w-full max-w-sm justify-items-center gap-3 text-center">
                  <h2
                    id="projects-licence"
                    tabIndex={-1}
                    className={cn(
                      styles.licenceHeading,
                      "text-2xl font-semibold",
                    )}
                  >
                    {t("Projects source licence")}
                  </h2>
                  <ProjectsPrice />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {t(
                      "One developer. Eligible updates are included for 12 months. You keep access to covered versions.",
                    )}
                  </p>
                  <ProjectsCheckout />
                  <Link href="/orders/recover" className={frame.textLink}>
                    {t("I already purchased")}
                  </Link>
                </div>
              }
              extra={
                <div className="space-y-4">
                  <MarketingActionGroup align="center">
                    <MarketingLinkButton variant="outline">
                      <ProjectsAnchor action="demo" href="#preview">
                        {t("Try Projects")}
                      </ProjectsAnchor>
                    </MarketingLinkButton>
                    <MarketingLinkButton variant="outline">
                      <ProjectsLink
                        action="integration"
                        href={projectsGuideHref}
                      >
                        {t("Read the Projects integration guide")}
                      </ProjectsLink>
                    </MarketingLinkButton>
                  </MarketingActionGroup>
                  <p className={framed.heroMeta}>
                    {t("Preview version {value0}", {
                      value0: PRODUCT_COMPONENT_VERSIONS.projectsPreview,
                    })}
                  </p>
                </div>
              }
            />
          </header>
          <section
            data-graphite-panel="surface"
            id="preview"
            aria-labelledby="pack-preview"
            className={cn(frame.band, styles.preview, framed.demo)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <MarketingSectionHeader
              titleId="pack-preview"
              align="left"
              className={framed.sectionHeader}
              title={t("Try the connected workspace")}
              description={
                demoOrigin
                  ? t(
                      "Change a sample project’s status, then open Activity to see the change.",
                    )
                  : undefined
              }
            />
            <ProjectsExperience
              demoOrigin={demoOrigin}
              view="board"
              version={PRODUCT_COMPONENT_VERSIONS.projectsPreview}
            />
          </section>
          <section
            aria-labelledby="pack-compositions"
            className={cn(frame.band, frame.padded)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <MarketingSectionHeader
              titleId="pack-compositions"
              align="left"
              className={framed.sectionHeader}
              title={t("Included compositions")}
              description={t(
                "Use the directory, saved views, details and editor through ProjectWorkspace. Import the roadmap, allocation matrix, Kanban board, activity feed or overview individually.",
              )}
            />
            <ul className={cn(styles.packCards, framed.packCards)}>
              {projectsPackCompositions.map((entry) => (
                <li
                  key={entry.file}
                  data-catalog-id={entry.file}
                  data-catalog-pack="projects"
                >
                  <Link
                    href={projectsCompositionHref(entry.file)}
                    data-catalog-action="entry"
                    className={styles.packCard}
                  >
                    <CompositionThumbnail
                      entry={entry}
                      locale={t.locale}
                      alt=""
                    />
                    <div className={styles.packCardCopy}>
                      <p className={styles.cardMeta}>
                        {t(projectsCompositionKindLabels[entry.kind])}
                      </p>
                      <h3>{t(entry.title)}</h3>
                      <p>{t(entry.body)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="pack-delivery" className={frame.band}>
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.bandIntro}>
              <MarketingSectionHeader
                titleId="pack-delivery"
                align="left"
                className={framed.sectionHeader}
                title={t("Delivery and integration")}
              />
            </div>
            <div className={cn(styles.contract, framed.contract)}>
              <div>
                <h2>{t("What you receive")}</h2>
                <p>
                  {t(
                    "A licensed source archive with typed compositions, the standalone demo, a React example, the guide and the dependency lockfile.",
                  )}
                </p>
              </div>
              <div>
                <h2>{t("What your app provides")}</h2>
                <p>
                  {t(
                    "Use React 19, PyColors UI and tokens, Tailwind CSS 4 and Lucide. Your app provides records, permissions, persistence and server totals where needed.",
                  )}
                </p>
              </div>
            </div>
            <ul className={cn(styles.integrationLinks, framed.linkRow)}>
              <li>
                <ProjectsLink
                  action="integration"
                  href={projectsGuideHref}
                  className={frame.textLink}
                >
                  {t("Read the Projects integration guide")}
                </ProjectsLink>
              </li>
            </ul>
          </section>
        </div>
      </Container>
    </main>
  );
}
