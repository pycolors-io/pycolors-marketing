import {
  AppWindow,
  ArrowUpRight,
  ListTree,
  PanelsTopLeft,
  SquarePen,
} from "lucide-react";
import { StarterArchitectureMap } from "@/components/starters/starter-architecture-map";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { ArchitectureMap } from "./architecture-map";
import styles from "./home-architecture.module.css";

const diagrams = {
  projects: {
    title: "How Projects connects to your app",
    description:
      "Your React app loads the records and saves changes. ProjectWorkspace uses those records to render the directory and open a project for editing.",
    href: "/docs/guides/projects",
    action: "Integration guide",
  },
  fullstack: {
    title: "Two clients, one Fullstack backend",
    description:
      "The Web and native apps call the same oRPC API. Better Auth manages sign-in, and Prisma connects the backend to PostgreSQL.",
    href: "/docs/starter-pro/backend#architecture",
    action: "Explore the backend architecture",
  },
} as const;

export function HomeArchitecture({
  product,
}: {
  product: keyof typeof diagrams;
}) {
  const t = useCopy();
  const diagram = diagrams[product];
  const id = `home-${product}-map`;
  const heading = `${id}-heading`;
  return (
    <figure
      id={id}
      tabIndex={-1}
      aria-labelledby={heading}
      className={styles.figure}
    >
      <figcaption className={styles.caption}>
        <div>
          <h2 id={heading}>{t(diagram.title)}</h2>
          <p>{t(diagram.description)}</p>
        </div>
        <Link href={diagram.href} prefetch={false}>
          {t(diagram.action)} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </figcaption>
      {product === "fullstack" ? (
        <StarterArchitectureMap
          fullstack
          labelledBy={heading}
          className={styles.canvas}
        />
      ) : (
        <ArchitectureMap
          labelledBy={heading}
          className={styles.canvas}
          sources={[
            {
              icon: AppWindow,
              label: t("Data source"),
              title: t("Your React app"),
              accent: "projects",
            },
          ]}
          hub={{
            icon: PanelsTopLeft,
            label: t("Workspace component"),
            title: "ProjectWorkspace",
            accent: "projects",
          }}
          outputs={[
            {
              icon: ListTree,
              label: t("Browse records"),
              title: t("Project directory"),
            },
            {
              icon: SquarePen,
              label: t("Edit a record"),
              title: t("Project editor"),
            },
          ]}
        />
      )}
    </figure>
  );
}
