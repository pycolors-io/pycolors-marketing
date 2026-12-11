"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SITE_STYLE } from "./marketing-styles";
import {
  isProductStyle,
  SITE_STYLE_STORAGE_KEY,
  type ProductStyle,
} from "./product-style";

const changeEvent = "pycolors:site-style-change";
const serverStyle = (): ProductStyle => DEFAULT_SITE_STYLE;
let unsavedChoice = false;

export function getSiteStyle(): ProductStyle {
  const value =
    typeof document !== "undefined" &&
    document.documentElement.dataset.siteStyle;
  return isProductStyle(value) ? value : DEFAULT_SITE_STYLE;
}

function applyStyle(style: ProductStyle) {
  const root = document.documentElement;
  if (root.dataset.siteStyle === style && root.dataset.marketingStyle === style)
    return;
  root.dataset.siteStyle = style;
  root.dataset.marketingStyle = style;
  window.dispatchEvent(new Event(changeEvent));
}

export function setSiteStyle(style: ProductStyle) {
  try {
    window.localStorage.setItem(SITE_STYLE_STORAGE_KEY, style);
    unsavedChoice = false;
  } catch {
    // Keep an explicit choice for this document when a write has been denied.
    unsavedChoice = true;
  }
  applyStyle(style);
}

function subscribe(notify: () => void) {
  window.addEventListener(changeEvent, notify);
  return () => window.removeEventListener(changeEvent, notify);
}

export function useSiteStyle(initialSnapshot = serverStyle): ProductStyle {
  return useSyncExternalStore(subscribe, getSiteStyle, initialSnapshot);
}

/** Reconcile the head bootstrap with storage when the shared layout mounts. */
export function watchStoredSiteStyle() {
  function restore() {
    try {
      const saved = window.localStorage.getItem(SITE_STYLE_STORAGE_KEY);
      applyStyle(isProductStyle(saved) ? saved : DEFAULT_SITE_STYLE);
    } catch {
      // The document already carries its pre-paint or in-memory choice.
    }
  }
  function onStorage(event: StorageEvent) {
    if (event.key !== SITE_STYLE_STORAGE_KEY && event.key !== null) return;
    try {
      if (event.storageArea && event.storageArea !== window.localStorage)
        return;
    } catch {
      return;
    }
    unsavedChoice = false;
    restore();
  }
  window.addEventListener("storage", onStorage);
  if (!unsavedChoice) restore();
  return () => window.removeEventListener("storage", onStorage);
}
