import { Braces, Database, Network, Users } from "lucide-react";
import { MARKETING_BRAND } from "@/lib/brand-identity";
import styles from "./starter-fullstack-scene.module.css";

function BrandSymbol() {
  return (
    <svg
      viewBox={MARKETING_BRAND.symbol.viewBox}
      focusable="false"
      data-brand-symbol
    >
      <path
        d={MARKETING_BRAND.symbol.path}
        transform={MARKETING_BRAND.symbol.transform}
        fill="currentColor"
        fillRule={MARKETING_BRAND.symbol.fillRule}
      />
    </svg>
  );
}

function Rows() {
  return (
    <div className={styles.rows}>
      {[0, 1, 2].map((row) => (
        <div key={row}>
          <span />
          <span>
            <i />
            <i />
          </span>
          <i />
        </div>
      ))}
    </div>
  );
}

function Browser() {
  return (
    <div className={styles.browser} data-fullstack-browser>
      <div className={styles.chrome}>
        <i />
        <i />
        <i />
        <span />
      </div>
      <div className={styles.browserBody}>
        <div className={styles.sidebar}>
          <BrandSymbol />
          <i />
          <i />
          <i />
          <i />
          <i />
          <span />
        </div>
        <div className={styles.workspace}>
          <div className={styles.heading}>
            <span>
              <i />
              <i />
            </span>
            <i />
          </div>
          <div className={styles.workspacePanels}>
            <div className={styles.overview}>
              <span />
              <div className={styles.bars}>
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className={styles.summary}>
                <i />
                <i />
                <i />
              </div>
            </div>
            <Rows />
          </div>
          <div className={styles.workspaceFooter}>
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

function Phone() {
  return (
    <div className={styles.phone} data-fullstack-phone>
      <div className={styles.phoneScreen}>
        <span className={styles.island} />
        <div className={styles.phoneHeading}>
          <BrandSymbol />
          <span />
          <i />
        </div>
        <div className={styles.phoneFeature}>
          <Users />
          <i />
          <i />
          <div>
            <span />
            <span />
            <span />
          </div>
        </div>
        <Rows />
        <div className={styles.phoneNavigation}>
          <i />
          <i />
          <i />
        </div>
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}

function SharedApi() {
  return (
    <div className={styles.api} data-fullstack-api>
      <div className={styles.apiHeading}>
        <Braces />
        <span>
          <i />
          <i />
        </span>
        <i />
      </div>
      <div className={styles.apiModules}>
        <span>
          <Users />
        </span>
        <span>
          <Database />
        </span>
        <span>
          <Network />
        </span>
      </div>
    </div>
  );
}

/** Illustrative Web, native and shared-source layers; no product UI is operated. */
export function StarterFullstackScene({
  variant,
}: Readonly<{ variant: "hero" | "web" | "backend" }>) {
  const hero = variant === "hero";
  return (
    <div
      className={styles.scene}
      data-starter-fullstack-scene={variant}
      aria-hidden="true"
    >
      {variant !== "web" ? (
        <div className={styles.connections}>
          <svg
            viewBox={hero ? "0 0 1000 500" : "0 0 1000 750"}
            focusable="false"
          >
            <path
              d={
                hero
                  ? "M355 280V390Q355 410 380 410H565M805 245V390Q805 410 780 410H565"
                  : "M310 260V475Q310 500 335 500H530M815 350V475Q815 500 790 500H530"
              }
            />
            <circle cx={hero ? 565 : 530} cy={hero ? 410 : 500} r="6" />
          </svg>
        </div>
      ) : null}
      <Browser />
      {variant !== "web" ? (
        <>
          <Phone />
          <SharedApi />
        </>
      ) : null}
    </div>
  );
}
