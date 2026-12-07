"use client";

import { Box, Layers3, PanelsTopLeft } from "lucide-react";
import { Button } from "@pycolors/ui";
import {
  useHomeSystemScroll,
  type HomeSystemStage,
} from "./use-home-system-scroll";
import type { ReactNode } from "react";
import styles from "./home-system-sequence.module.css";

const stages = [
  { value: "components", icon: Box },
  { value: "blocks", icon: Layers3 },
  { value: "application", icon: PanelsTopLeft },
] as const;

export type HomeSystemSequenceLabels = Readonly<
  Record<HomeSystemStage, string> & { preview: string }
>;

/** A scroll-led assembly with native controls and a static server preview. */
export function HomeSystemSequence({
  labels,
  captures,
}: Readonly<{
  captures: Record<HomeSystemStage, ReactNode>;
  labels: HomeSystemSequenceLabels;
}>) {
  const { stage, trackRef, pinRef, sceneRef, controlsRef, selectStage } =
    useHomeSystemScroll();

  return (
    <div
      ref={trackRef}
      className={styles.track}
      data-home-system-track
      data-scroll-story
    >
      <div ref={pinRef} className={styles.pin} data-home-system-pin>
        <figure className={`${styles.sequence} pycolors-product-preview`}>
          <div
            ref={controlsRef}
            className={styles.controls}
            data-product-style-contrast
            role="group"
            aria-label={labels.preview}
          >
            {stages.map(({ value, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                variant="ghost"
                aria-pressed={stage === value}
                onClick={() => selectStage(value)}
              >
                <Icon aria-hidden="true" />
                <span>{labels[value]}</span>
              </Button>
            ))}
          </div>

          <div ref={sceneRef} className={styles.scene} data-stage={stage}>
            {stages.map(({ value }) => (
              <div
                key={value}
                className={styles.layer}
                data-layer={value}
                aria-hidden={stage !== value}
              >
                {captures[value]}
              </div>
            ))}
            <div className={styles.progress} aria-hidden="true">
              <span />
            </div>
          </div>

          <figcaption className={styles.caption}>
            <span>{labels.preview}</span>
            <span>{labels[stage]}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
