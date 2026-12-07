import {
  ArrowRight,
  ArrowUpRight,
  CalendarRange,
  ChartNoAxesCombined,
  Grid2X2,
} from "lucide-react";
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "@pycolors/ui";
import { Container } from "@/components/container";
import presentation from "@/components/marketing/presentation.module.css";
import hub from "@/components/marketing/catalogue-hub.module.css";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  projectsCatalogProduct,
  projectsCompositions,
  projectsCompositionHref,
  projectsPackHref,
} from "@/lib/products/projects-catalog";
import { projectsDemoOrigin } from "@/lib/products/projects-preview";
import { CompositionThumbnail } from "../ui-pro/composition-thumbnail";
import styles from "./ui-projects-showcase.module.css";

const exhibits = [
  { file: "project-overview", label: "Portfolio", icon: ChartNoAxesCombined },
  { file: "project-allocation", label: "Allocation", icon: Grid2X2 },
  { file: "project-roadmap", label: "Roadmap", icon: CalendarRange },
].map(({ file, ...tab }) => {
  const entry = projectsCompositions.find((item) => item.file === file);
  if (!entry) throw new Error(`Missing Projects catalog entry: ${file}`);
  return { entry, ...tab };
});

export function UiProjectsShowcase() {
  const t = useCopy();
  const origin = projectsDemoOrigin(process.env.UI_PRO_PROJECTS_PREVIEW_ORIGIN);
  return (
    <section
      id="ui-pro-components"
      data-mono-accent="projects"
      tabIndex={-1}
      aria-labelledby="ui-pro-components-heading"
      className={`${hub.uiSection} ${hub.uiContentSection}`}
    >
      <Container>
        <div className={styles.intro}>
          <div>
            <p className={styles.product}>
              <Badge
                variant="outline"
                size="sm"
                className={presentation.proBadge}
              >
                {t("Pro")}
              </Badge>
              {t(projectsCatalogProduct.packLabel)}
              <span aria-hidden="true">·</span>
              <span>{t("Private preview")}</span>
            </p>
            <h2 id="ui-pro-components-heading">{t("Project planning")}</h2>
            <p className={styles.description}>
              {t(
                "Inspect your portfolio, open a project, and see who owns the next milestone.",
              )}
            </p>
          </div>
          <Link
            href={projectsPackHref}
            className={styles.link}
            data-mono-product-link
          >
            {t("Explore the Projects pack")}{" "}
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <Tabs defaultValue={exhibits[0].entry.file} className={styles.exhibits}>
          <TabsList
            aria-label={t("Project planning views")}
            className={styles.tabs}
          >
            {exhibits.map(({ entry, label, icon: Icon }) => (
              <TabsTrigger key={entry.file} value={entry.file}>
                <Icon size={15} aria-hidden="true" /> {t(label)}
              </TabsTrigger>
            ))}
          </TabsList>
          {exhibits.map(({ entry }) => (
            <TabsContent
              key={entry.file}
              value={entry.file}
              className={styles.panel}
            >
              <div className={styles.caption}>
                <div>
                  <h3>{t(entry.title)}</h3>
                  <p>{t(entry.body)}</p>
                </div>
                <Link
                  className={styles.link}
                  href={projectsCompositionHref(entry.file)}
                  data-mono-product-link
                >
                  {t("Component details")}{" "}
                  <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
              </div>
              <ProjectsExperience
                inline
                catalogId={entry.file}
                frameTitle={t("Interactive preview: {name}", {
                  name: t(entry.title),
                })}
                demoOrigin={origin}
                component={entry.view ? undefined : entry.file}
                view={entry.view}
                sourcePath={entry.sourcePath}
                fallback={
                  <CompositionThumbnail
                    entry={entry}
                    locale={t.locale}
                    alt={t(entry.alt)}
                  />
                }
              />
            </TabsContent>
          ))}
        </Tabs>
      </Container>
    </section>
  );
}
