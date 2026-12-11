import type { ReactNode } from "react";
import styles from "./starter-pro-included.module.css";

/** Server-rendered grid of Starter Pro foundations; no scroll-driven motion. */
export function StarterProFoundations({
  introduction,
  children,
}: Readonly<{
  introduction: ReactNode;
  children: ReactNode;
}>) {
  return (
    <div className={styles.story} data-marketing-motion="off">
      <div className={styles.intro}>{introduction}</div>
      <div className={styles.grid}>{children}</div>
    </div>
  );
}
