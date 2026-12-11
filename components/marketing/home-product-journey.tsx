"use client";

import { useId, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import { useScrollLinkedRail } from "./use-scroll-linked-rail";
import styles from "./home.module.css";

/** The homepage keeps its existing visual contract around the shared rail. */
export function HomeProductJourney({
  introduction,
  footer,
  count,
  children,
}: Readonly<{
  introduction: ReactNode;
  footer: ReactNode;
  count: number;
  children: ReactNode;
}>) {
  const tSite = useCopy();
  const id = useId();
  const {
    active,
    canScroll,
    journeyRef,
    stageRef,
    railRef,
    previous,
    next,
    onKeyDown,
    cancelNavigation,
  } = useScrollLinkedRail({
    count,
    itemSelector: "[data-home-product]",
    activeAttribute: "data-home-active",
    progressProperty: "--journey-progress",
    viewportWidthProperty: "--journey-viewport-width",
    fullViewport: true,
  });

  return (
    <div className={styles.productJourney} data-scroll-story>
      {introduction}
      <div ref={journeyRef} className={styles.productJourneyTrack}>
        <div ref={stageRef} className={styles.productJourneyStage}>
          <div className={styles.productJourneyControls}>
            <span>{tSite("Scroll to explore")}</span>
            <div>
              <span
                className={styles.productJourneyPosition}
                aria-live="polite"
                aria-atomic="true"
              >
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label={tSite("Previous product")}
                aria-controls={id}
                disabled={active === 0}
                onClick={previous}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={tSite("Next product")}
                aria-controls={id}
                disabled={active === count - 1}
                onClick={next}
              >
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          <div
            ref={railRef}
            id={id}
            className={styles.productRail}
            role="group"
            aria-label={tSite("Explore the products")}
            tabIndex={canScroll ? 0 : undefined}
            onPointerDown={cancelNavigation}
            onWheel={cancelNavigation}
            onKeyDown={onKeyDown}
          >
            {children}
          </div>
          <div className={styles.productJourneyProgress} aria-hidden="true">
            <span
              style={{
                transform: `scaleX(var(--journey-progress, ${count ? (active + 1) / count : 1}))`,
              }}
            />
          </div>
          {footer}
        </div>
      </div>
    </div>
  );
}
