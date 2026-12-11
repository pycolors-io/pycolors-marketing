"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./footer.module.css";

export function FooterLinkGroup({
  title,
  children,
}: Readonly<{ title: string; children: ReactNode }>) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const update = () => {
      const details = detailsRef.current;
      if (!details) return;
      // Keep the server-rendered directory available without JavaScript, and
      // never hide a focused destination when the viewport becomes narrower.
      details.open =
        desktop.matches || details.contains(document.activeElement);
    };

    // The desktop directory is always expanded; the summary is only a heading.
    const keepOpen = () => {
      const details = detailsRef.current;
      if (details && desktop.matches && !details.open) details.open = true;
    };

    update();
    desktop.addEventListener("change", update);
    detailsRef.current?.addEventListener("toggle", keepOpen);
    const details = detailsRef.current;
    return () => {
      desktop.removeEventListener("change", update);
      details?.removeEventListener("toggle", keepOpen);
    };
  }, []);

  return (
    <details
      ref={detailsRef}
      open
      className={styles.linkGroup}
      data-footer-group
    >
      <summary className={styles.groupSummary}>
        <h2>{title}</h2>
        <ChevronDown aria-hidden="true" className={styles.groupIndicator} />
      </summary>
      <div className={styles.groupContent}>{children}</div>
    </details>
  );
}
