import { Badge } from "@pycolors/ui";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import presentation from "@/components/marketing/presentation.module.css";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import { projectsPackGroups } from "@/lib/blocks/discovery";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  projectsCatalogProduct,
  projectsCompositionHref,
} from "@/lib/products/projects-catalog";
import { CompositionThumbnail } from "./composition-thumbnail";
import styles from "./ui-pro.module.css";

export function ProjectsCatalog({ demoOrigin }: { demoOrigin: string | null }) {
  const t = useCopy();
  return (
    <div className={styles.catalog} data-mono-accent="projects">
      <nav className={styles.groupNav} aria-label={t("Browse by use")}>
        <p aria-hidden="true">{t("Browse by use")}</p>
        <ul className={styles.navGroups}>
          {projectsPackGroups.map((group) => (
            <li key={group.id} data-project-group={group.id}>
              <a className={styles.navCategory} href={`#category-${group.id}`}>
                {t(group.title)}
                <span className={styles.navCount}>{group.entries.length}</span>
              </a>
              <ul className={styles.navEntries}>
                {group.entries.map((entry) => (
                  <li key={entry.file}>
                    <a href={`#${entry.file}`}>{t(entry.title)}</a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.catalogContent}>
        {projectsPackGroups.map((group) => (
          <section
            key={group.id}
            data-project-group={group.id}
            aria-labelledby={`category-${group.id}`}
            className={styles.catalogGroup}
          >
            <div className={styles.groupHeader}>
              <h3 id={`category-${group.id}`} tabIndex={-1}>
                {t(group.title)}
              </h3>
              <span>
                {t(
                  group.entries.length === 1
                    ? "{count} composition"
                    : "{count} compositions",
                  { count: group.entries.length },
                )}
              </span>
            </div>
            <div className={styles.componentGrid}>
              {group.entries.map((entry) => {
                const name = t(entry.title);
                const href = projectsCompositionHref(entry.file);
                return (
                  <figure
                    key={entry.file}
                    id={entry.file}
                    aria-labelledby={`${entry.file}-title`}
                    aria-describedby={`${entry.file}-access`}
                    tabIndex={-1}
                    data-catalog-id={entry.file}
                    data-catalog-pack="projects"
                    className={styles.component}
                  >
                    <figcaption className={styles.componentCaption}>
                      <div className={styles.captionTitle}>
                        <h4 id={`${entry.file}-title`}>
                          <Link
                            href={href}
                            data-catalog-action="entry"
                            data-mono-product-link
                          >
                            {name}
                            <ArrowUpRight aria-hidden="true" />
                          </Link>
                        </h4>
                        <span
                          id={`${entry.file}-access`}
                          className={styles.packAccess}
                        >
                          <Badge
                            variant="outline"
                            size="sm"
                            className={presentation.proBadge}
                          >
                            {t("Pro")}
                          </Badge>{" "}
                          <span>{t(projectsCatalogProduct.packLabel)}</span>
                        </span>
                      </div>
                      <p>{t(entry.summary ?? entry.body)}</p>
                      <details className={styles.usageDetails}>
                        <summary>
                          {t("How it works")}
                          <span className="sr-only"> — {name}</span>
                          <ChevronDown aria-hidden="true" />
                        </summary>
                        <p>{t(entry.interactions)}</p>
                      </details>
                    </figcaption>
                    <ProjectsExperience
                      inline
                      catalogId={entry.file}
                      frameTitle={t("Interactive preview: {name}", { name })}
                      demoOrigin={demoOrigin}
                      component={entry.view ? undefined : entry.file}
                      view={entry.view}
                      sourcePath={entry.sourcePath}
                      fallback={
                        <Link
                          href={href}
                          data-catalog-action="entry"
                          tabIndex={-1}
                          aria-labelledby={`${entry.file}-title`}
                        >
                          <CompositionThumbnail
                            entry={entry}
                            locale={t.locale}
                            alt={t(entry.cardPreview?.alt ?? entry.alt)}
                          />
                        </Link>
                      }
                    />
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
