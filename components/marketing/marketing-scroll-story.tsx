"use client";

import { useId, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@pycolors/ui";
import { SiteButton } from "@/components/site-button";
import { useScrollLinkedRail } from "./use-scroll-linked-rail";
import styles from "./marketing-scroll-story.module.css";

type ScrollStoryLabels = Readonly<{
  hint: string;
  previous: string;
  next: string;
  gallery: string;
}>;

/** Server-rendered cards retain native links inside an optional desktop story. */
export function MarketingScrollStory({
  count,
  labels,
  className,
  children,
}: Readonly<{
  count: number;
  labels: ScrollStoryLabels;
  className?: string;
  children: ReactNode;
}>) {
  const id = useId();
  const {
    active,
    journeyRef,
    stageRef,
    railRef,
    previous,
    next,
    onKeyDown,
    cancelNavigation,
  } = useScrollLinkedRail({ count, syncAnchors: true });

  return (
    <div className={cn(styles.story, className)} data-scroll-story>
      <div ref={journeyRef} className={styles.track} data-scroll-story-track>
        <div ref={stageRef} className={styles.stage} data-scroll-story-stage>
          <div className={styles.controls}>
            <span>{labels.hint}</span>
            <div>
              <span className={styles.position}>
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(count).padStart(2, "0")}
              </span>
              <SiteButton
                type="button"
                variant="outline"
                size="icon"
                aria-label={labels.previous}
                aria-controls={id}
                disabled={count < 2 || active === 0}
                onClick={previous}
              >
                <ArrowLeft aria-hidden="true" />
              </SiteButton>
              <SiteButton
                type="button"
                variant="outline"
                size="icon"
                aria-label={labels.next}
                aria-controls={id}
                disabled={count < 2 || active === count - 1}
                onClick={next}
              >
                <ArrowRight aria-hidden="true" />
              </SiteButton>
            </div>
          </div>
          <div
            ref={railRef}
            id={id}
            className={styles.rail}
            role="group"
            aria-label={labels.gallery}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={cancelNavigation}
            onWheel={cancelNavigation}
          >
            <div className={styles.items}>{children}</div>
          </div>
          <div className={styles.progress} aria-hidden="true">
            <span
              style={{
                transform: `scaleX(var(--scroll-story-progress, ${count ? (active + 1) / count : 1}))`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
