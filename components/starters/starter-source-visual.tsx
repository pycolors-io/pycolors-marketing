import styles from "./starter-source-visual.module.css";

/** Decorative archive composition; the adjacent ZIP list describes real files. */
export function StarterSourceVisual() {
  return (
    <div className={styles.scene} data-starter-source-visual aria-hidden="true">
      <div className={styles.shadow} />
      <div className={styles.folderBack} />
      <div className={styles.folderWell} />

      <div className={styles.document}>
        <span />
        <i />
        <i />
        <i />
      </div>

      <div className={styles.sourcePlate} data-source-layer="backend">
        <svg viewBox="0 0 120 62" aria-hidden="true" focusable="false">
          <rect x="7" y="9" width="35" height="40" rx="6" />
          <path d="M18 22L13 29L18 36M30 22L35 29L30 36M42 29H73M73 15V45M73 15H91M73 45H91" />
          <rect x="91" y="6" width="20" height="18" rx="5" />
          <rect x="91" y="36" width="20" height="18" rx="5" />
        </svg>
        <div className={styles.codeLines}>
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>

      <div className={styles.sourcePlate} data-source-layer="mobile">
        <svg viewBox="0 0 80 100" aria-hidden="true" focusable="false">
          <rect x="18" y="6" width="44" height="83" rx="9" />
          <path d="M32 13H48M34 81H46" />
          <rect x="25" y="25" width="30" height="24" rx="4" />
          <path d="M26 59H54M26 66H45" />
        </svg>
        <div className={styles.mobileLines}>
          <i />
          <i />
        </div>
      </div>

      <div className={styles.folderFront}>
        <span className={styles.folderInset} />
        <span className={styles.folderDetail} />
      </div>
    </div>
  );
}
