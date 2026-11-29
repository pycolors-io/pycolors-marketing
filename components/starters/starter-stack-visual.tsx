import { Braces, Grid2X2, PanelsTopLeft } from "lucide-react";
import styles from "./starter-stack-visual.module.css";

/** Schematic source layers; the surrounding card provides the explanation. */
export function StarterStackVisual({
  variant,
}: Readonly<{ variant: "web" | "native" | "backend" }>) {
  return (
    <div
      className={styles.scene}
      data-starter-stack-visual={variant}
      aria-hidden="true"
    >
      {variant === "web" ? (
        <>
          <div className={styles.webWindow}>
            <div className={styles.webChrome}>
              <i />
              <i />
              <i />
            </div>
            <div className={styles.webLayout}>
              <div className={styles.webSidebar}>
                <PanelsTopLeft />
                <i />
                <i />
                <i />
              </div>
              <div className={styles.webContent}>
                <span />
                <div>
                  <i />
                  <i />
                  <i />
                </div>
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className={styles.tile} data-tile="web-detail">
            <Braces />
            <span className={styles.codeLines}>
              <i />
              <i />
              <i />
            </span>
          </div>
        </>
      ) : variant === "native" ? (
        <>
          <div className={styles.tile} data-tile="interface">
            <Grid2X2 />
            <span className={styles.interfaceRows}>
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={styles.tile} data-tile="code">
            <Braces />
            <span className={styles.codeLines}>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={styles.tile} data-tile="composition">
            <PanelsTopLeft />
            <span className={styles.interfaceGrid}>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
        </>
      ) : (
        <>
          <div className={styles.connections}>
            <svg viewBox="0 0 800 350" focusable="false">
              <path d="M350 175H450Q475 175 475 150V95Q475 70 500 70H548M350 175H523M475 175V255Q475 280 500 280H586" />
              <circle cx="475" cy="175" r="5" />
            </svg>
          </div>
          <div className={styles.source}>
            <Braces />
            <span className={styles.codeLines}>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className={styles.database} data-store="first" />
          <div className={styles.database} data-store="second" />
          <div className={styles.database} data-store="third" />
        </>
      )}
    </div>
  );
}
