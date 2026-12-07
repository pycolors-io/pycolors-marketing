"use client";

import { ChevronDown, PanelsTopLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useCopy } from "@/lib/i18n/use-copy";
import { useSiteStyle } from "@/lib/use-site-style";
import styles from "./block-showcase.module.css";

type BlockLinks = Readonly<{ preview: string; source: string }>;

export function BlockReferenceLinks({ preview, source }: BlockLinks) {
  const t = useCopy();
  return (
    <noscript>
      <div className={styles.referenceLinks}>
        <a href={preview}>{t("Preview")}</a>
        <a href={source}>{t("View source")}</a>
      </div>
    </noscript>
  );
}

export function BlockCatalogExample({
  lead,
  links,
  title,
  children,
}: {
  lead: boolean;
  links?: BlockLinks;
  title: string;
  children: ReactNode;
}) {
  const t = useCopy();
  const compact = useSiteStyle() === "mono";
  const [disclosure, setDisclosure] = useState<"unvisited" | "closed" | "open">(
    "unvisited",
  );

  if (lead) return children;
  // Keep the live instance after its first expanded presentation.
  if (!compact && disclosure === "unvisited") setDisclosure("closed");

  return (
    <details
      className={compact ? styles.catalogExample : "contents"}
      open={!compact || disclosure === "open"}
      onFocusCapture={() => {
        if (!compact) setDisclosure("open");
      }}
      onToggle={(event) => {
        if (compact)
          setDisclosure(event.currentTarget.open ? "open" : "closed");
      }}
    >
      <summary hidden={!compact}>
        <PanelsTopLeft aria-hidden="true" />
        {t("Preview + source")}
        <span className="sr-only"> — {title}</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      {disclosure === "unvisited" && links && (
        <BlockReferenceLinks {...links} />
      )}
      {disclosure !== "unvisited" && children}
    </details>
  );
}
