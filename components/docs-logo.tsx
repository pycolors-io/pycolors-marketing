"use client";

import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { Logo } from "./logo";
import styles from "./docs/docs-design.module.css";

/** Vercel-style docs brand: the site logo, a slash and the Docs section link. */
export function DocsLogo() {
  const tSite = useCopy();

  return (
    <span className={styles.headerLogo}>
      <Logo showSymbol={false} />
      <span className={styles.headerSection}>
        <span aria-hidden="true" className={styles.headerSlash}>
          /
        </span>
        <Link href="/docs" className={styles.headerSectionLink}>
          {tSite("Docs")}
        </Link>
      </span>
    </span>
  );
}
