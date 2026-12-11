"use client";

import { useCallback, useRef, useState } from "react";

export type HomeSystemStage = "components" | "blocks" | "application";

const stageProgress: Record<HomeSystemStage, number> = {
  components: 0,
  blocks: 0.5,
  application: 1,
};

function clamp(value: number) {
  return Math.max(0, Math.min(value, 1));
}

function writeProgress(scene: HTMLDivElement, progress: number) {
  scene.style.setProperty("--sequence-compose", String(clamp(progress * 2)));
  scene.style.setProperty(
    "--sequence-expand",
    String(clamp((progress - 0.5) * 2)),
  );
}

/** Native controls select the composed layer. */
export function useHomeSystemScroll() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const currentStage = useRef<HomeSystemStage>("components");
  const [stage, setStage] = useState<HomeSystemStage>("components");

  const updateStage = useCallback((next: HomeSystemStage) => {
    if (currentStage.current === next) return;
    currentStage.current = next;
    setStage(next);
  }, []);

  const selectStage = useCallback(
    (next: HomeSystemStage) => {
      updateStage(next);
      const scene = sceneRef.current;
      if (!scene) return;
      writeProgress(scene, stageProgress[next]);
    },
    [updateStage],
  );

  return { stage, sceneRef, selectStage };
}
