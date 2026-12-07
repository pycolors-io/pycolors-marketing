import {
  ArrowUpRight,
  Folder,
  LayoutDashboard,
  PanelLeft,
  Users,
} from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { catalogEntries } from "@/lib/blocks/discovery";
import styles from "./discovery.module.css";

const sidebar = catalogEntries.find(
  (entry) => entry.id === "app-shells/responsive-sidebar",
);
const stats = catalogEntries.find(
  (entry) => entry.id === "data/stats-overview",
);
const table = catalogEntries.find((entry) => entry.id === "data/data-table");

export function DashboardLayout() {
  const t = useCopy();
  if (!sidebar || !stats || !table) return null;

  return (
    <figure className={styles.dashboardLayout} id="dashboard-blocks">
      <figcaption>
        <LayoutDashboard aria-hidden="true" />
        <span>
          {t("Dashboard layout")}
          <small>{t("Demo data")}</small>
        </span>
      </figcaption>
      <div className={styles.dashboardParts}>
        <Link href={sidebar.demoHref} className={styles.shellPart}>
          <strong>
            {t(sidebar.title)} <ArrowUpRight aria-hidden="true" />
          </strong>
          <span className={styles.navRows}>
            <span>
              <PanelLeft aria-hidden="true" />
              {t("Overview")}
            </span>
            <span>
              <Folder aria-hidden="true" />
              {t("Projects")}
            </span>
            <span>
              <Users aria-hidden="true" />
              {t("Team")}
            </span>
          </span>
        </Link>
        <Link href={stats.demoHref} className={styles.statsPart}>
          <strong>
            {t(stats.title)} <ArrowUpRight aria-hidden="true" />
          </strong>
          <span className={styles.metricRow}>
            <span>
              {t("Active projects")} <b>24</b>
            </span>
            <span>
              {t("Team members")} <b>12</b>
            </span>
          </span>
        </Link>
        <Link href={table.demoHref} className={styles.tablePart}>
          <strong>
            {t(table.title)} <ArrowUpRight aria-hidden="true" />
          </strong>
          <span className={styles.recordRow}>
            <span>{t("Northwind")}</span>
            <span>{t("Available")}</span>
          </span>
        </Link>
      </div>
    </figure>
  );
}
