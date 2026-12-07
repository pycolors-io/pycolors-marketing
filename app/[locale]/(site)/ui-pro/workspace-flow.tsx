import { ArrowUpRight, Braces, Check, ListFilter } from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import styles from "./ui-pro.module.css";

const workspaceSteps = [
  "projects-list",
  "project-details",
  "project-editor",
].flatMap(
  (file) => projectsCompositions.find((entry) => entry.file === file) ?? [],
);

export function WorkspaceFlow() {
  const t = useCopy();
  return (
    <figure className={styles.workspaceFlow} id="workspace-flow">
      <figcaption>
        <Braces aria-hidden="true" />
        <code>ProjectWorkspace</code>
      </figcaption>
      <ol>
        {workspaceSteps.map(({ file, title }) => (
          <li key={file}>
            <a href={`#${file}`}>
              <strong>
                {t(title)} <ArrowUpRight aria-hidden="true" />
              </strong>
              <span className={styles.stepPreview}>
                {file === "projects-list" ? (
                  <>
                    <ListFilter aria-hidden="true" /> <span>{t("Search")}</span>
                    <code>state.projects</code>
                  </>
                ) : file === "project-details" ? (
                  <>
                    <span>{t("Status")}</span>
                    <small>{t("Active")}</small>
                  </>
                ) : (
                  <>
                    <Check aria-hidden="true" />{" "}
                    <span>{t("Save changes")}</span>
                    <code>onUpdate</code>
                  </>
                )}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </figure>
  );
}
