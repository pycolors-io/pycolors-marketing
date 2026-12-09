import { Badge, cn } from "@pycolors/ui";
import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react";
import { Container } from "@/components/container";
import { MarketingBreadcrumb } from "@/components/marketing/breadcrumb";
import { PageHero } from "@/components/marketing/page-hero";
import presentation from "@/components/marketing/presentation.module.css";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { SiteButton } from "@/components/site-button";
import { catalogEntries } from "@/lib/blocks/discovery";
import {
  uiComponentCount,
  uiComponentGroups,
} from "@/lib/docs/ui-component-groups";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";
import { getCopy } from "@/lib/i18n/server-copy";
import { highlightTsx } from "@/lib/highlight-tsx";
import { dependencies, devDependencies } from "@/package.json";
import { formatVersion } from "@/lib/version";
import { projectsPackHref } from "@/lib/products/projects-catalog";
import { ComponentBrowser } from "./component-browser";
import { ComponentGuide } from "./component-guide";
import { ComponentSpecimen } from "./component-specimen";
import frame from "@/components/marketing/framed-page.module.css";
import framed from "../ui-framed.module.css";
import styles from "./components.module.css";

const title = "UI Components";
const description =
  "Explore public React components, copy code examples and try licensed workspace components from the PyColors UI Pro Projects pack.";

// Date of the last editorial change to this catalog, independent of deployments.
const catalogUpdatedOn = "2026-12-01";
const workspaceComponents = catalogEntries
  .filter((entry) => entry.access === "pro")
  .filter(
    (entry) =>
      entry.pack === "projects" &&
      entry.nature === "component" &&
      entry.integration === "workspace",
  );

function stackLabel(name: string, version: string, prefix = "") {
  const major = version.match(/^[~^]?(\d+)\./)?.[1];
  return major ? `${name} ${prefix}${major}` : name;
}

const previewStack = [
  stackLabel("React", dependencies.react),
  stackLabel("Next.js", dependencies.next),
  stackLabel("Tailwind CSS", devDependencies.tailwindcss, "v"),
  stackLabel("TypeScript", devDependencies.typescript),
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata({ title, description }, "/ui/components", locale);
}

export default async function UiComponentsPage() {
  const t = await getCopy();
  const emptyExample = `import { EmptyState } from "@pycolors/ui";

export function NoResults() {
  return (
    <EmptyState
      title=${JSON.stringify(t("No matching projects"))}
      description=${JSON.stringify(t("Try a shorter search or clear a filter."))}
    />
  );
}`;
  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "focus:outline-none",
        styles.page,
        frame.page,
        frame.medium,
        framed.page,
      )}
    >
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <div className={framed.heroNav}>
              <UiSectionNav
                active="components"
                breadcrumb={<MarketingBreadcrumb route="/ui/components" />}
              />
            </div>
            <PageHero
              align="center"
              variant="compact"
              className={framed.pageHero}
              title={title}
              titleAccent={t("Components")}
              description={t(
                "Search {count} public React components across {groups} categories, or explore workspace components from the Projects pack.",
                {
                  count: uiComponentCount,
                  groups: uiComponentGroups.length,
                },
              )}
            />
            <nav
              className={cn(styles.links, framed.heroLinks)}
              aria-label={t("On this page")}
            >
              <SiteButton asChild variant="outline" size="sm">
                <a href="#installation">
                  <Terminal aria-hidden="true" />
                  {t("Install @pycolors/ui")}
                </a>
              </SiteButton>
              <a href="#projects-components" className={styles.textLink}>
                {t("Projects components")}
              </a>
              <a href="#component-guide" className={styles.textLink}>
                {t("Selection guide")}
              </a>
              <a href="#faq" className={styles.textLink}>
                {t("FAQ")}
              </a>
            </nav>
          </header>
          <div className={frame.band}>
            <span className={frame.cross} aria-hidden="true" />
            <dl className={framed.facts}>
              <div className={styles.packageFact}>
                <dt>{t("npm package")}</dt>
                <dd>
                  <code>@pycolors/ui</code> <span>{formatVersion()}</span>
                </dd>
              </div>
              <div>
                <dt>{t("Preview environment")}</dt>
                <dd>
                  <ul className={styles.stack}>
                    {previewStack.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div className={styles.updated}>
                <dt>{t("Last updated")}</dt>
                <dd>
                  <time dateTime={catalogUpdatedOn}>
                    {new Intl.DateTimeFormat(t.locale, {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(catalogUpdatedOn))}
                  </time>
                </dd>
              </div>
            </dl>
          </div>
          <div className={cn(frame.band, framed.visualSection)}>
            <span className={frame.cross} aria-hidden="true" />
            <ComponentBrowser
              groups={uiComponentGroups.map((group) => ({
                id: group.id,
                title: t(group.title),
                description: t(group.description),
                icon: <group.icon aria-hidden="true" />,
                entries: group.components.map(([name, slug]) => ({
                  name,
                  slug,
                  title: t(name),
                  specimen: <ComponentSpecimen slug={slug} />,
                })),
              }))}
            />
          </div>
          <section
            id="projects-components"
            tabIndex={-1}
            aria-labelledby="projects-components-title"
            className={cn(styles.projects, frame.band, framed.projects)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={styles.projectsHeader}>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge
                  variant="outline"
                  size="sm"
                  className={presentation.proBadge}
                >
                  {t("Pro")}
                </Badge>
                <span>{t("Private preview")}</span>
              </div>
              <h2 id="projects-components-title">{t("Projects components")}</h2>
              <p>
                {t(
                  "Try the public demos. The Projects pack includes the source under licence.",
                )}
              </p>
              <Link href={projectsPackHref} className={styles.textLink}>
                {t("Explore the Projects pack")}{" "}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <ul className={styles.projectsCards}>
              {workspaceComponents.map((entry) => (
                <li key={entry.id} className={styles.projectsRow}>
                  <h3>
                    <Link
                      href={entry.demoHref}
                      className={styles.projectsLink}
                      aria-describedby={`about-${entry.id}`}
                    >
                      {t(entry.title)}
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </h3>
                  <p id={`about-${entry.id}`}>{t(entry.description)}</p>
                </li>
              ))}
            </ul>
          </section>
          <div className={framed.bands}>
            <ComponentGuide emptyExample={await highlightTsx(emptyExample)} />
          </div>
        </div>
      </Container>
    </main>
  );
}
