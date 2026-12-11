"use client";

import { ChevronDown } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./discovery.module.css";

const query = "(max-width: 40rem)";
const onServer = () => false;
const isNarrow = () => window.matchMedia(query).matches;
function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function BlockCategoryIndex({
  count,
  label,
  children,
}: {
  count: number;
  label: string;
  children: ReactNode;
}) {
  const compact = useSyncExternalStore(subscribe, isNarrow, onServer);
  const [opened, setOpened] = useState(false);

  return (
    <details
      className={compact ? styles.categoryDisclosure : "contents"}
      open={!compact || opened}
      onToggle={(event) => {
        if (compact) setOpened(event.currentTarget.open);
      }}
      onClick={(event) => {
        if (
          compact &&
          event.target instanceof Element &&
          event.target.closest("a[href^='#']")
        ) {
          event.currentTarget.open = false;
        }
      }}
    >
      <summary hidden={!compact}>
        {label} <span>{count}</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
