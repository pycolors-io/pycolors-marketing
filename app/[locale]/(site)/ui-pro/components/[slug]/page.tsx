import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@pycolors/ui";
import { Container } from "@/components/container";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import frame from "@/components/marketing/framed-page.module.css";
import { PageHero } from "@/components/marketing/page-hero";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import { ProjectsLink } from "@/components/ui-pro/projects-events";
import { getCopy } from "@/lib/i18n/server-copy";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import {
  projectsPackCompositions,
  projectsPackGroups,
} from "@/lib/blocks/discovery";
import {
  projectsCompositionHref,
  projectsCompositionKindLabels,
  projectsGuideHref,
  projectsPackHref,
  projectsScreenshot,
} from "@/lib/products/projects-catalog";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";
import { PRODUCT_COMPONENT_VERSIONS } from "@/lib/products/public-catalog.generated";
import { projectsPreviewBadges } from "../../projects-preview-badges";
import styles from "../../ui-pro.module.css";
import framed from "../../ui-pro-framed.module.css";

type Props = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;
const catalogueOrder = projectsPackGroups.flatMap((group) => group.entries);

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
  const index = catalogueOrder.findIndex((item) => item.file === entry.file);
  const previous = catalogueOrder[index - 1];
  const next = catalogueOrder[index + 1];
  const demoOrigin = projectsDemoOrigin(
    process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN,
  );
  return (
    <main
      id="content"
      tabIndex={-1}
      data-catalog-id={entry.file}
      data-catalog-pack="projects"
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
                  { label: "Projects pack", href: t.href(projectsPackHref) },
                  {
                    label: entry.title,
                    href: t.href(projectsCompositionHref(entry.file)),
                  },
                ]}
              />
            </div>
            <PageHero
              data-graphite-intro
              variant="compact"
              align="center"
              className={cn(styles.detailHero, framed.pageHero)}
              badges={[
                ...projectsPreviewBadges,
                { label: projectsCompositionKindLabels[entry.kind] },
              ]}
              title={t(entry.title)}
              description={t(entry.body)}
            />
          </header>
          <section
            id="preview"
            aria-label={t(entry.title)}
            className={cn(frame.band, styles.preview, framed.demo)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <ProjectsExperience
              data-graphite-panel
              demoOrigin={demoOrigin}
              version={PRODUCT_COMPONENT_VERSIONS.projectsPreview}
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
          </section>
          <section
            aria-label={t("Integration")}
            className={cn(frame.band, framed.flushBand)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={cn(styles.contract, framed.contract)}>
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
            <p className={cn(styles.availability, framed.availability)}>
              {t("Composition source is available to Projects buyers.")}
            </p>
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
              <li>
                <Link
                  href={projectsPackHref}
                  data-catalog-action="product"
                  data-catalog-product="projects"
                  className={frame.textLink}
                >
                  {t("Explore the Projects pack")}
                </Link>
              </li>
            </ul>
          </section>
          <nav
            className={cn(styles.detailPager, framed.pager)}
            data-mono-accent="projects"
            aria-label={t("Projects pack compositions")}
          >
            {previous && (
              <Link
                href={projectsCompositionHref(previous.file)}
                rel="prev"
                data-mono-product-link
              >
                <span>
                  <ArrowLeft aria-hidden="true" />
                  {t("Previous")}
                </span>
                <strong>{t(previous.title)}</strong>
              </Link>
            )}
            {next && (
              <Link
                href={projectsCompositionHref(next.file)}
                rel="next"
                data-mono-product-link
              >
                <span>
                  {t("Next")}
                  <ArrowRight aria-hidden="true" />
                </span>
                <strong>{t(next.title)}</strong>
              </Link>
            )}
          </nav>
        </div>
      </Container>
    </main>
  );
}
