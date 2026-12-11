"use client";

import { useEffect, useRef } from "react";

/**
 * Lets a soft light follow a mouse or pen across the home bento cells. It only
 * writes two CSS custom properties on the hovered link; the server-rendered
 * cells keep their static state and touch input is ignored.
 */
export function HomeBentoSpotlight() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = marker.current?.previousElementSibling;
    if (!(list instanceof HTMLElement)) return;
    let frame = 0;

    function follow(event: PointerEvent) {
      if (event.pointerType === "touch" || !(event.target instanceof Element))
        return;
      const cell = event.target.closest("a");
      if (!(cell instanceof HTMLElement) || !list?.contains(cell)) return;
      const { clientX, clientY } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = cell.getBoundingClientRect();
        cell.style.setProperty("--spot-x", `${clientX - bounds.left}px`);
        cell.style.setProperty("--spot-y", `${clientY - bounds.top}px`);
      });
    }

    list.addEventListener("pointermove", follow, { passive: true });
    return () => {
      list.removeEventListener("pointermove", follow);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={marker} hidden />;
}
