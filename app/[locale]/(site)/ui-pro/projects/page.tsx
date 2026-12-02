import { CompositionThumbnail } from "../composition-thumbnail";
import type { Metadata } from "next";
import { Container } from "@/components/container";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { MarketingSectionHeader } from "@/components/marketing/section-header";
import {
  MarketingActionGroup,
  MarketingLinkButton,
} from "@/components/marketing/cta-panel";
import { PageHero } from "@/components/marketing/page-hero";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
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
import { version } from "../../../../../../../packages/ui-pro/delivery/VERSION.json";
import { projectsPreviewBadges } from "../projects-preview-badges";
import styles from "../ui-pro.module.css";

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
    <main id="content" tabIndex={-1}>
      <Container className="marketing-page-intro">
        <Breadcrumb
          items={[
            { label: "Home", href: t.href("/") },
            { label: "PyColors UI Pro", href: t.href("/ui-pro") },
            { label: "Projects", href: t.href(projectsPackHref) },
          ]}
        />
        <PageHero
          data-graphite-intro
          variant="compact"
          align="center"
          className={styles.packHero}
          badges={[...projectsPreviewBadges, { label: "Projects pack" }]}
          title={t("The Projects workspace")}
          titleAccent="Projects"
          description={t(
            "Find and edit records in the directory, move them in Kanban, follow changes in Activity, and jump back into a filtered list from Overview.",
          )}
          actions={
            <MarketingActionGroup align="center">
              <MarketingLinkButton>
                <ProjectsAnchor action="demo" href="#preview">
                  {t("Try Projects")}
                </ProjectsAnchor>
              </MarketingLinkButton>
              <MarketingLinkButton variant="outline">
                <ProjectsLink action="integration" href={projectsGuideHref}>
                  {t("Read the Projects integration guide")}
                </ProjectsLink>
              </MarketingLinkButton>
            </MarketingActionGroup>
          }
          extra={
            <p className="text-sm text-muted-foreground">
              {t("Preview version {value0}", { value0: version })}
            </p>
          }
        />
        <MarketingSectionShell
          data-graphite-panel="surface"
          id="preview"
          spacing="compact"
          aria-labelledby="pack-preview"
          className={styles.preview}
        >
          <MarketingSectionHeader
            titleId="pack-preview"
            align="left"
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
            version={version}
          />
        </MarketingSectionShell>
        <MarketingSectionShell aria-labelledby="pack-compositions">
          <MarketingSectionHeader
            titleId="pack-compositions"
            align="left"
            title={t("Included compositions")}
            description={t(
              "Use the directory, saved views, details and editor through ProjectWorkspace. Import the roadmap, allocation matrix, Kanban board, activity feed or overview individually.",
            )}
          />
          <ul className={styles.packCards}>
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
        </MarketingSectionShell>
        <MarketingSectionShell aria-labelledby="pack-delivery">
          <MarketingSectionHeader
            titleId="pack-delivery"
            align="left"
            title={t("Delivery and integration")}
          />
          <div className={styles.contract}>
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
            <div>
              <h2
                id="projects-licence"
                tabIndex={-1}
                className={styles.licenceHeading}
              >
                {t("Prepared licence offer")}
              </h2>
              <p>
                {t(
                  "€99 excluding tax, paid once for one developer. Eligible updates are included for 12 months. Licensed versions remain usable across your projects. Public sales are deferred.",
                )}
              </p>
            </div>
          </div>
          <ul className={styles.integrationLinks}>
            <li>
              <ProjectsLink action="integration" href={projectsGuideHref}>
                {t("Read the Projects integration guide")}
              </ProjectsLink>
            </li>
            <li>
              <Link href="/orders/recover">{t("I already purchased")}</Link>
            </li>
          </ul>
        </MarketingSectionShell>
      </Container>
    </main>
  );
}
