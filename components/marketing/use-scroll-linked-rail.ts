"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type ScrollLinkedRailOptions = Readonly<{
  count: number;
  itemSelector?: string;
  activeAttribute?: string;
  progressProperty?: string;
  viewportWidthProperty?: string;
  fullViewport?: boolean;
  /** Keep native fragment links and focus aligned with a pinned story. */
  syncAnchors?: boolean;
}>;

function clamp(value: number, maximum: number) {
  return Math.max(0, Math.min(value, maximum));
}

function cardsIn(rail: HTMLDivElement, itemSelector: string) {
  return Array.from(rail.querySelectorAll<HTMLElement>(itemSelector));
}

function railStart(rail: HTMLDivElement) {
  const inset =
    Number.parseFloat(window.getComputedStyle(rail).paddingInlineStart) || 0;
  return rail.getBoundingClientRect().left + inset;
}

function markActiveCards(
  rail: HTMLDivElement,
  active: number,
  itemSelector: string,
  activeAttribute: string,
) {
  cardsIn(rail, itemSelector).forEach((card, index) => {
    const value = String(index === active);
    if (card.getAttribute(activeAttribute) !== value)
      card.setAttribute(activeAttribute, value);
  });
}

/** Shared enhancement: native rails become scroll stories only when they fit. */
export function useScrollLinkedRail({
  count,
  itemSelector = "[data-scroll-story-item]",
  activeAttribute = "data-scroll-story-active",
  progressProperty = "--scroll-story-progress",
  viewportWidthProperty = "--scroll-story-viewport-width",
  fullViewport = false,
  syncAnchors = false,
}: ScrollLinkedRailOptions) {
  const journeyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const navigateRef = useRef<
    ((left: number, instant?: boolean) => void) | null
  >(null);
  const destination = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [canScroll, setCanScroll] = useState(true);

  useEffect(() => {
    const journey = journeyRef.current;
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!journey || !stage || !rail) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let needsMeasure = true;
    let linked = false;
    let maximum = 0;
    let travel = 0;
    let top = 0;
    let drivenLeft = rail.scrollLeft;
    let destinationLeft: number | null = null;

    function updateActive() {
      if (!rail || destination.current !== null) return;
      if (maximum > 1 && maximum - rail.scrollLeft <= 2) {
        const last = Math.max(0, count - 1);
        setActive(last);
        markActiveCards(rail, last, itemSelector, activeAttribute);
        return;
      }
      const edge = railStart(rail);
      let nearest = 0;
      let distance = Infinity;
      cardsIn(rail, itemSelector).forEach((card, index) => {
        const delta = Math.abs(card.getBoundingClientRect().left - edge);
        if (delta < distance) {
          nearest = index;
          distance = delta;
        }
      });
      setActive(nearest);
      markActiveCards(rail, nearest, itemSelector, activeAttribute);
    }
    function update() {
      frame = 0;
      if (!journey || !stage || !rail) return;
      if (needsMeasure) {
        needsMeasure = false;
        rail.style.setProperty(
          viewportWidthProperty,
          `${fullViewport ? document.documentElement.clientWidth || window.innerWidth : rail.clientWidth}px`,
        );
        const journeyTop = journey.getBoundingClientRect().top;
        const wasPinned =
          linked && top - journeyTop >= 0 && top - journeyTop <= travel;
        maximum = Math.max(0, rail.scrollWidth - rail.clientWidth);
        setCanScroll(maximum > 1);
        if (maximum <= 1) updateActive();
        top = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
        const height = stage.getBoundingClientRect().height;
        linked =
          !preference.matches &&
          window.innerWidth >= 1024 &&
          height > 0 &&
          height + top + 24 <= window.innerHeight &&
          maximum > 1;
        travel = linked
          ? Math.max(maximum * 0.8, window.innerHeight * 1.25)
          : 0;
        if (linked) {
          journey.dataset.scrollLinked = "true";
          journey.style.height = `${height + travel}px`;
        } else {
          delete journey.dataset.scrollLinked;
          journey.style.removeProperty("height");
          journey.style.removeProperty(progressProperty);
          // Preserve the current cards when a short viewport releases the pin.
          if (wasPinned && maximum > 1)
            window.scrollTo({
              top: window.scrollY + journeyTop - top,
              behavior: "instant",
            });
        }
      }
      if (linked) {
        const progress = clamp(
          (top - journey.getBoundingClientRect().top) / travel,
          1,
        );
        drivenLeft = progress * maximum;
        journey.style.setProperty(progressProperty, String(progress));
        if (Math.abs(rail.scrollLeft - drivenLeft) > 0.5)
          rail.scrollLeft = drivenLeft;
      }
      // Reaching the destination also settles browsers without scrollend support.
      if (
        destination.current !== null &&
        destinationLeft !== null &&
        Math.abs(rail.scrollLeft - destinationLeft) <= 2
      ) {
        destination.current = null;
        destinationLeft = null;
      }
      if (maximum > 1) updateActive();
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    function measure() {
      destination.current = null;
      destinationLeft = null;
      needsMeasure = true;
      schedule();
    }
    function railScroll() {
      if (!rail || !journey) return;
      const distance = top - journey.getBoundingClientRect().top;
      if (
        linked &&
        distance >= 0 &&
        distance <= travel &&
        Math.abs(rail.scrollLeft - drivenLeft) > 2
      ) {
        drivenLeft = rail.scrollLeft;
        window.scrollTo({
          top:
            window.scrollY +
            journey.getBoundingClientRect().top -
            top +
            (rail.scrollLeft / maximum) * travel,
          behavior: "instant",
        });
      }
      schedule();
    }
    function interrupt() {
      destination.current = null;
      destinationLeft = null;
    }
    function settle() {
      if (destination.current !== null) {
        setActive(destination.current);
        if (rail)
          markActiveCards(
            rail,
            destination.current,
            itemSelector,
            activeAttribute,
          );
        destination.current = null;
        destinationLeft = null;
      } else schedule();
    }
    navigateRef.current = (left, instant = false) => {
      const behavior = preference.matches || instant ? "instant" : "smooth";
      const next = clamp(
        left,
        Math.max(0, rail.scrollWidth - rail.clientWidth),
      );
      destinationLeft = next;
      if (linked) {
        window.scrollTo({
          top:
            window.scrollY +
            journey.getBoundingClientRect().top -
            top +
            (next / maximum) * travel,
          behavior,
        });
      } else rail.scrollTo({ left: next, behavior });
    };

    function alignTarget(target: Element) {
      if (!rail) return;
      const card = target.closest<HTMLElement>(itemSelector);
      if (!card || !rail.contains(card)) return;
      const index = cardsIn(rail, itemSelector).indexOf(card);
      if (index < 0) return;
      destination.current = index;
      setActive(index);
      markActiveCards(rail, index, itemSelector, activeAttribute);
      // Focus and native fragments must land on an immediately readable card.
      navigateRef.current?.(
        rail.scrollLeft + card.getBoundingClientRect().left - railStart(rail),
        true,
      );
    }
    function onFocusIn(event: FocusEvent) {
      if (
        event.target instanceof Element &&
        event.target.matches(":focus-visible")
      )
        alignTarget(event.target);
    }
    function onHashChange() {
      let id: string;
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      if (!id) return;
      const target = document.getElementById(id);
      if (target) alignTarget(target);
    }
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    observer?.observe(stage);
    observer?.observe(rail);
    rail.addEventListener("scroll", railScroll, { passive: true });
    rail.addEventListener("scrollend", settle);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scrollend", settle);
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("pointerdown", interrupt, { passive: true });
    window.addEventListener("resize", measure);
    preference.addEventListener("change", measure);
    if (syncAnchors) {
      rail.addEventListener("focusin", onFocusIn);
      window.addEventListener("hashchange", onHashChange);
    }
    update();
    if (syncAnchors) onHashChange();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      rail.removeEventListener("scroll", railScroll);
      rail.removeEventListener("scrollend", settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("resize", measure);
      preference.removeEventListener("change", measure);
      if (syncAnchors) {
        rail.removeEventListener("focusin", onFocusIn);
        window.removeEventListener("hashchange", onHashChange);
      }
      delete journey.dataset.scrollLinked;
      journey.style.removeProperty("height");
      journey.style.removeProperty(progressProperty);
      rail.style.removeProperty(viewportWidthProperty);
      cardsIn(rail, itemSelector).forEach((card) =>
        card.removeAttribute(activeAttribute),
      );
      destination.current = null;
      navigateRef.current = null;
    };
  }, [
    count,
    itemSelector,
    activeAttribute,
    progressProperty,
    viewportWidthProperty,
    fullViewport,
    syncAnchors,
  ]);

  function navigate(index: number) {
    const rail = railRef.current;
    if (!rail || !count) return;
    const next = clamp(index, count - 1);
    const card = cardsIn(rail, itemSelector)[next];
    if (!card) return;
    destination.current = next;
    setActive(next);
    markActiveCards(rail, next, itemSelector, activeAttribute);
    navigateRef.current?.(
      rail.scrollLeft + card.getBoundingClientRect().left - railStart(rail),
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.target !== event.currentTarget ||
      !canScroll ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const current = destination.current ?? active;
    const index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : event.key === "ArrowRight"
            ? current + 1
            : event.key === "ArrowLeft"
              ? current - 1
              : null;
    if (index === null) return;
    event.preventDefault();
    navigate(index);
  }

  return {
    active,
    canScroll,
    journeyRef,
    stageRef,
    railRef,
    navigate,
    previous: () => navigate((destination.current ?? active) - 1),
    next: () => navigate((destination.current ?? active) + 1),
    onKeyDown,
    cancelNavigation: () => {
      destination.current = null;
    },
  };
}
