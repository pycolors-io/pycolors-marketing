"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteStyle } from "@/lib/use-site-style";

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

/** Optional desktop composition; native controls remain the fallback. */
export function useHomeSystemScroll() {
  const siteStyle = useSiteStyle();
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const currentStage = useRef<HomeSystemStage>("components");
  const manualSelection = useRef(false);
  const [stage, setStage] = useState<HomeSystemStage>("components");

  const updateStage = useCallback((next: HomeSystemStage) => {
    if (currentStage.current === next) return;
    currentStage.current = next;
    setStage(next);
  }, []);

  const selectStage = useCallback(
    (next: HomeSystemStage) => {
      // A queued measurement must not override a click that leaves focus outside.
      manualSelection.current = true;
      updateStage(next);
      const scene = sceneRef.current;
      if (!scene) return;
      delete scene.dataset.scrollDriven;
      writeProgress(scene, stageProgress[next]);
    },
    [updateStage],
  );

  useEffect(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    const scene = sceneRef.current;
    const controls = controlsRef.current;
    if (
      siteStyle === "mono" ||
      !track ||
      !pin ||
      !scene ||
      !controls ||
      typeof window.matchMedia !== "function"
    )
      return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fonts = document.fonts;
    let frame = 0;
    let needsMeasure = true;
    let linked = false;
    let focused = controls.contains(document.activeElement);
    let disposed = false;
    let top = 0;
    let travel = 0;

    function update() {
      frame = 0;
      if (!track || !pin || !scene) return;
      if (needsMeasure) {
        needsMeasure = false;
        const height = pin.getBoundingClientRect().height;
        top = Number.parseFloat(window.getComputedStyle(pin).top) || 0;
        linked =
          !preference.matches &&
          window.innerWidth >= 1024 &&
          height > 0 &&
          height + top + 24 <= window.innerHeight;
        travel = linked ? window.innerHeight * 1.1 : 0;
        if (linked) {
          track.dataset.scrollLinked = "true";
          track.style.height = `${height + travel}px`;
        } else {
          delete track.dataset.scrollLinked;
          track.style.removeProperty("height");
          scene.style.removeProperty("--sequence-compose");
          scene.style.removeProperty("--sequence-expand");
        }
      }

      if (!linked || focused || manualSelection.current) {
        delete scene.dataset.scrollDriven;
        return;
      }

      const progress = clamp(
        (top - track.getBoundingClientRect().top) / travel,
      );
      scene.dataset.scrollDriven = "true";
      writeProgress(scene, progress);
      updateStage(
        progress < 0.28
          ? "components"
          : progress < 0.72
            ? "blocks"
            : "application",
      );
    }

    function schedule() {
      if (!disposed && !frame) frame = window.requestAnimationFrame(update);
    }

    function measure() {
      needsMeasure = true;
      schedule();
    }

    function onScroll() {
      if (linked && !focused) {
        manualSelection.current = false;
        schedule();
      }
    }

    function onFocusIn() {
      focused = true;
      if (scene) delete scene.dataset.scrollDriven;
    }

    function onFocusOut(event: FocusEvent) {
      if (
        event.relatedTarget instanceof Node &&
        controls?.contains(event.relatedTarget)
      )
        return;
      focused = false;
      manualSelection.current = false;
      schedule();
    }

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(pin);
    observer?.observe(track);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    preference.addEventListener("change", measure);
    controls.addEventListener("focusin", onFocusIn);
    controls.addEventListener("focusout", onFocusOut);
    fonts?.addEventListener("loadingdone", measure);
    void fonts?.ready.then(() => {
      if (!disposed) measure();
    });
    update();

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      preference.removeEventListener("change", measure);
      controls.removeEventListener("focusin", onFocusIn);
      controls.removeEventListener("focusout", onFocusOut);
      fonts?.removeEventListener("loadingdone", measure);
      delete track.dataset.scrollLinked;
      delete scene.dataset.scrollDriven;
      track.style.removeProperty("height");
      scene.style.removeProperty("--sequence-compose");
      scene.style.removeProperty("--sequence-expand");
    };
  }, [siteStyle, updateStage]);

  return { stage, trackRef, pinRef, sceneRef, controlsRef, selectStage };
}
