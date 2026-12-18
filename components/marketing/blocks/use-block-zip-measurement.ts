import { useEffect, useRef } from "react";
import { hasAnalyticsConsent, trackMoneyPathEvent } from "@/lib/analytics";
import { blockZipMeasurementApproved } from "@/lib/analytics-contract";
import {
  type BlockId,
  blockZipSurface,
  isBlockId,
} from "@/lib/blocks/measurement";

import {
  PRIVACY_CONSENT_EVENT,
  PRIVACY_CONSENT_KEY,
} from "@/lib/privacy-consent";
import { isCatalogControlAvailable } from "@/components/analytics/catalog-control";

export function useBlockZipMeasurement(
  blockId: BlockId | undefined,
  active: boolean,
) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const exposed = useRef<Set<BlockId> | null>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (
      !blockZipMeasurementApproved ||
      !active ||
      !button ||
      !isBlockId(blockId) ||
      exposed.current?.has(blockId) ||
      typeof IntersectionObserver !== "function" ||
      !hasAnalyticsConsent()
    )
      return;
    const catalogSurface = blockZipSurface(window.location.pathname, blockId);
    if (!catalogSurface) return;

    // Subscribe only on opening a public panel with prior consent. Never infer
    // an impression from a click, a render, or a later change of preference.
    let observer: IntersectionObserver | undefined;
    function stop() {
      const current = observer;
      observer = undefined;
      window.removeEventListener(PRIVACY_CONSENT_EVENT, stop);
      window.removeEventListener("storage", onStorage);
      try {
        current?.disconnect();
      } catch {
        // Ignore queued callbacks even if the browser cannot disconnect.
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === PRIVACY_CONSENT_KEY || event.key === null) stop();
    }

    const threshold = 0.5;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries.at(-1);
          if (
            !observer ||
            !entry ||
            entry.target !== button ||
            !entry.isIntersecting ||
            entry.intersectionRatio < threshold ||
            entry.intersectionRect.width <= 0 ||
            entry.intersectionRect.height <= 0 ||
            !isCatalogControlAvailable(button)
          )
            return;
          stop();
          exposed.current ??= new Set();
          exposed.current.add(blockId);
          trackMoneyPathEvent({
            event: "block_zip_exposed",
            entryId: blockId,
            catalogSurface,
          });
        },
        { threshold },
      );
      // Invalidate queued observations across consent changes, including a
      // withdrawal followed by acceptance before the browser delivers them.
      window.addEventListener(PRIVACY_CONSENT_EVENT, stop);
      window.addEventListener("storage", onStorage);
      observer.observe(button);
    } catch {
      stop();
    }
    return stop;
  }, [active, blockId]);

  function recordRequest() {
    if (!blockZipMeasurementApproved || !active || !isBlockId(blockId)) return;
    const button = buttonRef.current;
    if (!button || !isCatalogControlAvailable(button)) return;
    const catalogSurface = blockZipSurface(window.location.pathname, blockId);
    if (catalogSurface)
      trackMoneyPathEvent({
        event: "block_zip_requested",
        entryId: blockId,
        catalogSurface,
      });
  }

  return { buttonRef, recordRequest };
}
