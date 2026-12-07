"use client";

import { ChevronDown, PanelsTopLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useCopy } from "@/lib/i18n/use-copy";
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
  const [disclosure, setDisclosure] = useState<"unvisited" | "closed" | "open">(
    "unvisited",
  );

  if (lead) return children;

  return (
    <details
      className={styles.catalogExample}
      open={disclosure === "open"}
      onToggle={(event) =>
        setDisclosure(event.currentTarget.open ? "open" : "closed")
      }
    >
      <summary>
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
