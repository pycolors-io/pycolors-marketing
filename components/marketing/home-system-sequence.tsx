"use client";

import { Box, Layers3, PanelsTopLeft } from "lucide-react";
import { Button } from "@pycolors/ui";
import {
  useHomeSystemScroll,
  type HomeSystemStage,
} from "./use-home-system-scroll";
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
}: Readonly<{ labels: HomeSystemSequenceLabels }>) {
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
        <figure className={styles.sequence}>
          <div
            ref={controlsRef}
            className={styles.controls}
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

          <div
            ref={sceneRef}
            className={styles.scene}
            data-stage={stage}
            aria-hidden="true"
          >
            <div className={styles.application}>
              <div className={styles.chrome}>
                <span />
                <span />
                <span />
              </div>
              <div className={styles.sidebar}>
                <Box />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className={styles.workspace}>
                <div className={styles.workspaceHeading}>
                  <i />
                  <span />
                </div>
                <div className={styles.workspaceContent}>
                  <div className={styles.chart}>
                    {[40, 65, 50, 90, 70, 100, 80].map((height, index) => (
                      <i key={index} style={{ height: `${height}%` }} />
                    ))}
                  </div>
                  <div className={styles.rows}>
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.block}>
              <div className={styles.blockHeading}>
                <Layers3 />
                <i />
                <span />
              </div>
              <div className={styles.primitives}>
                <div className={styles.field}>
                  <i />
                  <span />
                </div>
                <div className={styles.field}>
                  <i />
                  <span />
                </div>
                <div className={styles.action}>
                  <span />
                  <i />
                </div>
              </div>
            </div>

            <div className={styles.componentOutline} />
            <div className={styles.progress}>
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
