"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import {
  SidebarTrigger,
  useSidebar,
} from "fumadocs-ui/components/sidebar/base";
import { SearchTrigger } from "fumadocs-ui/layouts/shared/slots/search-trigger";

import { Container } from "@/components/container";
import { SiteHeader } from "@/components/layout/site-header";
import { DocsLogo } from "@/components/docs-logo";
import styles from "@/components/docs/docs-design.module.css";

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Global navigation stays identical; article navigation belongs to the sidebar. */
export function DocsHeader() {
  const tSite = useCopy();

  const { open, setOpen, mode } = useSidebar();
  const sidebarTriggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open || mode !== "drawer") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      sidebarTriggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen, mode]);

  return (
    <>
      <SiteHeader logo={<DocsLogo />} onMobileMenuOpen={() => setOpen(false)} />
      <div
        className="fixed inset-x-0 top-(--site-header-height) z-40 border-b border-border-subtle bg-background text-foreground md:hidden"
        data-docs-context
      >
        <Container className="flex items-center justify-between gap-3">
          <SidebarTrigger
            ref={sidebarTriggerRef}
            aria-label={tSite("Browse documentation")}
            className={`group inline-flex h-11 items-center gap-2 rounded-full text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none ${focusRing}`}
          >
            <PanelLeft
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-4"
            />
            {tSite("Documentation")}
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-3 transition-transform duration-150 group-aria-expanded:rotate-180 motion-reduce:transition-none"
            />
          </SidebarTrigger>
          <SearchTrigger
            className={`${styles.search} size-11 shrink-0 text-foreground ${focusRing}`}
          />
        </Container>
      </div>
    </>
  );
}
