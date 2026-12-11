"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

const HOVER_NAV_QUERY = "(hover: hover) and (pointer: fine)";
// Hover intent: a short delay ignores pointer passes, the close grace lets the
// pointer travel from the trigger into the floating panel.
const HOVER_OPEN_DELAY = 120;
const HOVER_CLOSE_DELAY = 200;
// A click that lands just after hover opened the panel confirms it.
const HOVER_CLICK_GRACE = 400;

/** Shared pointer and keyboard behavior for marketing and documentation menus. */
export function useHeaderDisclosure({
  open,
  onOpenChange,
  triggerRef,
  desktopQuery,
  switchImmediately = false,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  desktopQuery: string;
  /** Another menu is already open: hovering this trigger switches at once. */
  switchImmediately?: boolean;
}>) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const hoverTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const keyboardOpenedRef = React.useRef(false);
  const focusFirstLinkRef = React.useRef(false);
  const hoverOpenedAtRef = React.useRef(0);
  const pathname = usePathname();

  const clearHoverTimer = React.useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  // A delayed interaction must not survive dismissal, navigation or unmount.
  React.useEffect(() => clearHoverTimer, [clearHoverTimer, open, pathname]);

  React.useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        clearHoverTimer();
        if (open) onOpenChange(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      clearHoverTimer();
      if (!open) return;
      event.preventDefault();
      onOpenChange(false);
      // Hover never moves focus, including when Escape dismisses the panel.
      if (rootRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [clearHoverTimer, open, onOpenChange, triggerRef]);

  React.useEffect(() => {
    if (!open || !focusFirstLinkRef.current) return;
    focusFirstLinkRef.current = false;
    panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
  }, [open]);

  React.useEffect(() => {
    const media = window.matchMedia(desktopQuery);
    media.addEventListener("change", clearHoverTimer);
    return () => media.removeEventListener("change", clearHoverTimer);
  }, [clearHoverTimer, desktopQuery]);

  const rootProps = {
    onPointerEnter: (event) => {
      if (
        event.pointerType !== "mouse" ||
        !window.matchMedia(HOVER_NAV_QUERY).matches ||
        !window.matchMedia(desktopQuery).matches
      )
        return;
      clearHoverTimer();
      if (open) return;
      if (switchImmediately) {
        keyboardOpenedRef.current = false;
        hoverOpenedAtRef.current = Date.now();
        onOpenChange(true);
        return;
      }
      hoverTimerRef.current = setTimeout(() => {
        hoverTimerRef.current = null;
        if (!window.matchMedia(desktopQuery).matches) return;
        keyboardOpenedRef.current = false;
        hoverOpenedAtRef.current = Date.now();
        onOpenChange(true);
      }, HOVER_OPEN_DELAY);
    },
    onPointerLeave: (event) => {
      if (event.pointerType !== "mouse") return;
      clearHoverTimer();
      if (!open) return;
      hoverTimerRef.current = setTimeout(() => {
        hoverTimerRef.current = null;
        // Keep keyboard users' focused controls available when the mouse moves.
        if (
          panelRef.current?.contains(document.activeElement) ||
          (keyboardOpenedRef.current &&
            rootRef.current?.contains(document.activeElement))
        )
          return;
        onOpenChange(false);
      }, HOVER_CLOSE_DELAY);
    },
    onPointerDown: () => {
      clearHoverTimer();
      keyboardOpenedRef.current = false;
    },
    onBlur: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        clearHoverTimer();
        onOpenChange(false);
      }
    },
    onKeyDown: () => {
      keyboardOpenedRef.current = true;
    },
  } satisfies React.HTMLAttributes<HTMLDivElement>;
  const triggerProps = {
    onClick: (event) => {
      clearHoverTimer();
      keyboardOpenedRef.current = event.detail === 0;
      if (
        open &&
        event.detail > 0 &&
        Date.now() - hoverOpenedAtRef.current < HOVER_CLICK_GRACE
      )
        return;
      onOpenChange(!open);
    },
    onKeyDown: (event) => {
      if (event.key !== "ArrowDown") return;
      // ArrowDown opens the panel and moves focus to its first destination.
      event.preventDefault();
      clearHoverTimer();
      keyboardOpenedRef.current = true;
      if (open) {
        panelRef.current
          ?.querySelector<HTMLElement>("a[href], button")
          ?.focus();
        return;
      }
      focusFirstLinkRef.current = true;
      onOpenChange(true);
    },
  } satisfies React.ButtonHTMLAttributes<HTMLButtonElement>;

  return { rootRef, panelRef, rootProps, triggerProps };
}
