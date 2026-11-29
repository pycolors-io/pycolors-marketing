"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const protectedScopes = [
  "[data-home-hero]",
  "[data-scroll-story]",
  '[data-marketing-motion="off"]',
  '[aria-hidden="true"]',
  "[hidden]",
  "header.site-frame",
  "nav",
  "footer",
  "form",
  "dialog",
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[aria-live]:not([aria-live="off"])',
  '[role="status"]',
  '[role="alert"]',
  "[data-product-preview]",
  "[data-preview-layout]",
  "[data-theme-builder-components]",
].join(",");

const protectedContents = [
  "form",
  "dialog",
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[aria-live]:not([aria-live="off"])',
  '[role="status"]',
  '[role="alert"]',
  "[data-product-preview]",
  "[data-preview-layout]",
  "[data-theme-builder-components]",
].join(",");

function motionTargets(frame: HTMLElement) {
  const candidates = Array.from(
    frame.querySelectorAll<HTMLElement>(
      "[data-marketing-reveal],h1,h2,section h3,article,figure",
    ),
  ).filter(
    (element) =>
      !element.closest(protectedScopes) &&
      !element.querySelector(protectedContents) &&
      !element.hasAttribute("data-marketing-motion"),
  );
  const cards = candidates.filter(
    (element) =>
      element.tagName === "ARTICLE" && !element.querySelector("h1,h2,article"),
  );
  const targets: HTMLElement[] = [];
  for (const element of candidates) {
    if (element.tagName === "ARTICLE" && !cards.includes(element)) continue;
    if (cards.some((card) => card !== element && card.contains(element)))
      continue;
    if (targets.some((target) => target.contains(element))) continue;
    targets.push(element);
  }
  return targets;
}

/** Route-local progressive motion; server-rendered reading content stays visible. */
export function MarketingMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const frame = document.querySelector<HTMLElement>(
      '[data-marketing-design="editorial"]',
    );
    if (
      !frame ||
      typeof window.IntersectionObserver !== "function" ||
      typeof window.matchMedia !== "function"
    )
      return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let restore = () => {};

    function prepare() {
      restore();
      restore = () => {};
      if (!frame || preference.matches) return;

      const owned = new Map<
        HTMLElement,
        { delay: string; priority: string; kind: string | null }
      >();
      const siblings = new Map<Element, number>();

      function clearEntry(element: HTMLElement) {
        const previous = owned.get(element);
        if (!previous) return;
        element.removeAttribute("data-marketing-motion");
        if (previous.delay)
          element.style.setProperty(
            "--marketing-motion-delay",
            previous.delay,
            previous.priority,
          );
        else element.style.removeProperty("--marketing-motion-delay");
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              !entry.isIntersecting ||
              !(entry.target instanceof HTMLElement) ||
              !owned.has(entry.target)
            )
              continue;
            if (entry.target.dataset.marketingMotion !== "pending") continue;
            entry.target.dataset.marketingMotion = "visible";
            observer.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -32px 0px", threshold: 0 },
      );

      for (const element of motionTargets(frame)) {
        const bounds = element.getBoundingClientRect();
        // Already-passed content and hidden responsive variants stay untouched.
        if (bounds.bottom <= 0 || bounds.width === 0 || bounds.height === 0)
          continue;
        const previous = {
          delay: element.style.getPropertyValue("--marketing-motion-delay"),
          priority: element.style.getPropertyPriority(
            "--marketing-motion-delay",
          ),
          kind: element.getAttribute("data-marketing-motion-kind"),
        };
        owned.set(element, previous);
        const group = element.parentElement ?? frame;
        const index = siblings.get(group) ?? 0;
        siblings.set(group, index + 1);
        element.style.setProperty(
          "--marketing-motion-delay",
          `${(index % 3) * 40}ms`,
        );
        if (element.tagName === "ARTICLE")
          element.dataset.marketingMotionKind = "card";
        else if (element.tagName === "FIGURE")
          element.dataset.marketingMotionKind = "media";

        const visible =
          bounds.top < window.innerHeight &&
          bounds.left < window.innerWidth &&
          bounds.right > 0;
        element.dataset.marketingMotion = visible ? "visible" : "pending";
        if (!visible) observer.observe(element);
      }

      function onAnimationEnd(event: AnimationEvent) {
        if (
          event.target instanceof HTMLElement &&
          event.target.dataset.marketingMotion === "visible"
        )
          clearEntry(event.target);
      }

      function onFocusIn(event: FocusEvent) {
        if (!(event.target instanceof Element)) return;
        const target = event.target.closest<HTMLElement>(
          "[data-marketing-motion]",
        );
        if (!target || !owned.has(target)) return;
        // Keyboard navigation never lands inside a transparent animated card.
        observer.unobserve(target);
        clearEntry(target);
      }

      frame.addEventListener("animationend", onAnimationEnd);
      frame.addEventListener("focusin", onFocusIn);
      restore = () => {
        observer.disconnect();
        frame.removeEventListener("animationend", onAnimationEnd);
        frame.removeEventListener("focusin", onFocusIn);
        for (const [element, previous] of owned) {
          clearEntry(element);
          if (previous.kind === null)
            element.removeAttribute("data-marketing-motion-kind");
          else
            element.setAttribute("data-marketing-motion-kind", previous.kind);
        }
        owned.clear();
      };
    }

    prepare();
    preference.addEventListener("change", prepare);
    return () => {
      preference.removeEventListener("change", prepare);
      restore();
    };
  }, [pathname]);

  return null;
}
