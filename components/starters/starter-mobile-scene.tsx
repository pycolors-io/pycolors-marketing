import {
  Box,
  Circle,
  Database,
  Grid2X2,
  Layers3,
  LockKeyhole,
  Network,
  Server,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@pycolors/ui";
import { MARKETING_BRAND } from "@/lib/brand-identity";
import styles from "./starter-mobile-scene.module.css";

type SceneVariant = "hero" | "native" | "backend";

function Phone({
  className,
  alternate = false,
}: Readonly<{ className: string; alternate?: boolean }>) {
  return (
    <div
      className={cn(styles.phone, className)}
      data-mobile-device
      data-tone={alternate ? "cobalt" : "violet"}
    >
      <div className={styles.phoneScreen}>
        <span className={styles.island} />
        <div className={styles.screenHeader}>
          <span className={styles.appIcon}>
            <svg
              viewBox={MARKETING_BRAND.symbol.viewBox}
              aria-hidden="true"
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
          </span>
          <span className={styles.headingLines}>
            <i />
            <i />
          </span>
          <span className={styles.avatar} />
        </div>
        <div className={styles.featureCard}>
          <span className={styles.featureIcon}>
            {alternate ? <Grid2X2 /> : <Box />}
          </span>
          <span className={styles.featureLine} />
          <span className={styles.featureLine} />
          <div className={styles.tiles}>
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className={styles.screenRows}>
          {[0, 1, 2].map((row) => (
            <div className={styles.screenRow} key={row}>
              <span />
              <div>
                <i />
                <i />
              </div>
              <i />
            </div>
          ))}
        </div>
        <div className={styles.screenTabs}>
          <Grid2X2 />
          <Circle />
          <Layers3 />
        </div>
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}

function Module({
  icon: Icon,
  className,
  tone,
}: Readonly<{
  icon: LucideIcon;
  className?: string;
  tone: "violet" | "cobalt" | "teal";
}>) {
  return (
    <div
      className={cn(styles.module, className)}
      data-tone={tone}
      data-mobile-module
    >
      <span className={styles.moduleIcon}>
        <Icon />
      </span>
      <span className={styles.moduleLines}>
        <i />
        <i />
      </span>
      <span className={styles.moduleDetail} />
    </div>
  );
}

/** Decorative, schematic source composition; the caller supplies its caption. */
export function StarterMobileScene({
  variant,
}: Readonly<{ variant: SceneVariant }>) {
  return (
    <div
      className={styles.scene}
      data-starter-mobile-scene={variant}
      aria-hidden="true"
    >
      <div className={styles.composition}>
        {variant === "hero" ? (
          <>
            <div className={styles.heroPlane} />
            <Phone className={styles.heroSecondary} alternate />
            <Phone className={styles.heroPrimary} />
          </>
        ) : variant === "native" ? (
          <>
            <div className={styles.nativePlane} />
            <Phone className={styles.nativePhone} />
            <Module
              className={styles.nativeModuleFirst}
              icon={Box}
              tone="cobalt"
            />
            <Module
              className={styles.nativeModuleLast}
              icon={Layers3}
              tone="teal"
            />
          </>
        ) : (
          <>
            <svg
              className={styles.connections}
              viewBox="0 0 1000 800"
              focusable="false"
            >
              <path d="M460 302H602Q628 302 628 328V400H745" />
              <path d="M460 410H745" />
              <path d="M460 518H602Q628 518 628 492V420H745" />
              <circle cx="628" cy="410" r="8" />
            </svg>
            <div className={styles.apiPlate}>
              <div className={styles.plateHeader}>
                <Server />
                <span>
                  <i />
                  <i />
                </span>
                <span className={styles.connectionDot} />
              </div>
              <div className={styles.services}>
                <Module icon={LockKeyhole} tone="violet" />
                <Module icon={Database} tone="cobalt" />
                <Module icon={Network} tone="teal" />
              </div>
            </div>
            <Phone className={styles.backendPhone} alternate />
          </>
        )}
      </div>
    </div>
  );
}
