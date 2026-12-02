import { notFound } from "next/navigation";
import Image from "next/image";
import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { MarketingSectionShell } from "@/components/marketing/section-shell";
import { PageHero } from "@/components/marketing/page-hero";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import { ProjectsLink } from "@/components/ui-pro/projects-events";
import { getCopy } from "@/lib/i18n/server-copy";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { projectsPackCompositions } from "@/lib/blocks/discovery";
import {
  projectsCompositionHref,
  projectsCompositionKindLabels,
  projectsGuideHref,
  projectsPackHref,
  projectsScreenshot,
} from "@/lib/products/projects-catalog";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";
import { version } from "../../../../../../../../packages/ui-pro/delivery/VERSION.json";
import { projectsPreviewBadges } from "../../projects-preview-badges";
import styles from "../../ui-pro.module.css";

type Props = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return projectsPackCompositions.map(({ file }) => ({ slug: file }));
}

function composition(slug: string) {
  return (
    projectsPackCompositions.find(({ file }) => file === slug) ?? notFound()
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const entry = composition(slug);
  return localizePageMetadata(
    { title: entry.title, description: entry.body },
    projectsCompositionHref(entry.file),
    locale,
  );
}

export default async function ProjectsCompositionPage({ params }: Props) {
  const { slug } = await params;
  const t = await getCopy();
  const entry = composition(slug);
  const demoOrigin = projectsDemoOrigin(
    process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN,
  );
  return (
    <main
      id="content"
      tabIndex={-1}
      data-catalog-id={entry.file}
      data-catalog-pack="projects"
    >
      <Container className="marketing-page-intro">
        <Breadcrumb
          items={[
            { label: "Home", href: t.href("/") },
            { label: "PyColors UI Pro", href: t.href("/ui-pro") },
            { label: "Projects pack", href: t.href(projectsPackHref) },
            {
              label: entry.title,
              href: t.href(projectsCompositionHref(entry.file)),
            },
          ]}
        />
        <PageHero
          data-graphite-intro
          variant="compact"
          align="left"
          contentClassName="mx-0"
          className={styles.detailHero}
          badges={[
            ...projectsPreviewBadges,
            { label: projectsCompositionKindLabels[entry.kind] },
          ]}
          title={t(entry.title)}
          description={t(entry.body)}
        />
        <MarketingSectionShell
          id="preview"
          spacing="compact"
          aria-label={t(entry.title)}
          className={styles.preview}
        >
          <ProjectsExperience
            data-graphite-panel
            demoOrigin={demoOrigin}
            version={version}
            catalogId={entry.file}
            frameTitle={t("Interactive preview: {name}", {
              name: t(entry.title),
            })}
            component={entry.view ? undefined : entry.file}
            view={entry.view}
            sourcePath={entry.sourcePath}
            fallback={
              <Image
                unoptimized
                className={styles.detailFallback}
                src={projectsScreenshot(entry.file, t.locale)}
                width={entry.width}
                height={entry.height}
                alt={t(entry.alt)}
                sizes="(min-width: 768px) 85vw, 94vw"
              />
            }
          />
        </MarketingSectionShell>
        <MarketingSectionShell aria-label={t("Integration")}>
          <div className={styles.contract}>
            <div>
              <h2>{t("Try in the demo")}</h2>
              <p>{t(entry.interactions)}</p>
            </div>
            <div>
              <h2>{t("Integration")}</h2>
              <p>{t(entry.contract)}</p>
              <p className="mt-2">
                {entry.integration === "workspace"
                  ? t("Use this part of the pack through ProjectWorkspace.")
                  : t(
                      "This composition has its own export in the Projects source pack.",
                    )}
              </p>
            </div>
          </div>
          <p className={styles.availability}>
            {t("Composition source is available to Projects buyers.")}
          </p>
          <ul className={styles.integrationLinks}>
            <li>
              <ProjectsLink action="integration" href={projectsGuideHref}>
                {t("Read the Projects integration guide")}
              </ProjectsLink>
            </li>
            <li>
              <Link
                href={projectsPackHref}
                data-catalog-action="product"
                data-catalog-product="projects"
              >
                {t("Explore the Projects pack")}
              </Link>
            </li>
          </ul>
        </MarketingSectionShell>
      </Container>
    </main>
  );
}
