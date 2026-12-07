"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { Link } from "@/lib/i18n/navigation";
import { usePathname } from "@/lib/i18n/navigation";
import { ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import { HeaderAppearanceMenu } from "@/components/appearance-controls";

import { Container } from "@/components/container";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  cn,
} from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import {
  MOBILE_BROWSE_NAV_ITEMS,
  PRIMARY_NAV_ITEMS,
  PRODUCT_MENU_GROUPS,
  PRODUCT_MENU_SECONDARY_ITEMS,
  PYCOLORS_NAV_ITEMS,
  RESOURCE_MENU_GROUPS,
  RESOURCE_MENU_ITEMS,
  RESOURCE_NAV_ITEMS,
  type PrimaryMenu,
  type PrimaryNavItem,
} from "@/lib/layout.shared";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "../logo";
import { useHeaderDisclosure } from "./use-header-disclosure";
import styles from "./header-disclosure.module.css";

type SiteHeaderProps = Readonly<{
  docsLinks?: PrimaryNavItem[];
  logo?: React.ReactNode;
  desktopActions?: React.ReactNode;
  mobileActions?: React.ReactNode;
  onMobileMenuOpen?: () => void;
}>;

// Keep this media query aligned with the header's lg responsive utilities.
const DESKTOP_NAV_QUERY = "(min-width: 64rem)";
const [starterLink, ...desktopNavItems] = PRIMARY_NAV_ITEMS;
const catalogueLinks = PRODUCT_MENU_GROUPS.flatMap(
  (group) => group.items,
).filter((item) =>
  ["/ui/components", "/blocks", "/templates"].includes(item.href),
);
const productHrefs = [
  ...PRODUCT_MENU_GROUPS.flatMap((group) => group.items),
  ...PRODUCT_MENU_SECONDARY_ITEMS,
].map((item) => item.href);
const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function getMostSpecificActiveHref(pathname: string | null, hrefs: string[]) {
  if (!pathname) return null;
  return (
    hrefs
      .filter(
        (href) =>
          href.startsWith("/") &&
          (pathname === href || pathname.startsWith(`${href}/`)),
      )
      .sort((a, b) => b.length - a.length)[0] ?? null
  );
}

function isSameTabNavigation(event: React.MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    event.currentTarget.target !== "_blank"
  );
}

type NavigationContentProps = Readonly<{
  activeHref: string | null;
  onNavigate: React.MouseEventHandler<HTMLAnchorElement>;
}>;

function ProductGroups({ activeHref, onNavigate }: NavigationContentProps) {
  const tSite = useCopy();

  return (
    <div className={styles.productGroups}>
      {PRODUCT_MENU_GROUPS.map((group) => (
        <div key={group.title} className={styles.productGroup}>
          <p className={styles.productGroupTitle}>{tSite(group.title)}</p>
          <ul aria-label={tSite(group.title)} className={styles.productList}>
            {group.items.map((item) => {
              const current = activeHref === item.href;
              return (
                <li key={item.href} className="min-w-0">
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={current ? "page" : undefined}
                    className={cn(styles.productLink, focusRing)}
                  >
                    <span className={styles.productCopy}>
                      <span className={styles.productHeading}>
                        <span className={styles.productName}>
                          {tSite(item.label)}
                        </span>{" "}
                        {item.badge ? (
                          <span
                            className={
                              item.badge.kind === "price"
                                ? styles.productPrice
                                : styles.productStatus
                            }
                          >
                            {tSite(item.badge.label)}
                          </span>
                        ) : null}
                      </span>{" "}
                      <span className={styles.productDescription}>
                        {tSite(item.description)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function NavigationLinks({
  items,
  activeHref,
  onNavigate,
}: NavigationContentProps & Readonly<{ items: PrimaryNavItem[] }>) {
  const tSite = useCopy();

  return (
    <ul className={styles.secondaryLinks}>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            onClick={onNavigate}
            target={item.href.startsWith("https://") ? "_blank" : undefined}
            aria-description={tSite(
              item.href.startsWith("https://")
                ? "Opens in a new tab"
                : undefined,
            )}
            rel={
              item.href.startsWith("https://")
                ? "noreferrer noopener"
                : undefined
            }
            aria-current={activeHref === item.href ? "page" : undefined}
            className={cn(styles.secondaryLink, focusRing)}
          >
            {tSite(item.label)}
            {item.href.startsWith("https://") && (
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-3.5"
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DesktopNavigationMenu({
  menu,
  label,
  open,
  active,
  onOpenChange,
  triggerRef,
  children,
}: Readonly<{
  menu: PrimaryMenu;
  label: string;
  open: boolean;
  active: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  children: React.ReactNode;
}>) {
  const tSite = useCopy();

  const { rootRef, panelRef, rootProps, triggerProps } = useHeaderDisclosure({
    open,
    onOpenChange,
    triggerRef,
    desktopQuery: DESKTOP_NAV_QUERY,
  });
  const panelId = `${menu}-menu-${React.useId()}`;

  return (
    <div
      ref={rootRef}
      className="relative flex h-(--site-header-row-height) items-center"
      {...rootProps}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        data-active={active ? "true" : undefined}
        {...triggerProps}
        className={cn(styles.primaryLink, focusRing)}
      >
        {tSite(label)}
        <ChevronDown aria-hidden="true" className={styles.disclosureChevron} />
      </button>
      <div ref={panelRef} id={panelId} hidden={!open} className={styles.panel}>
        <div className={styles.panelFrame}>{tSite(children)}</div>
      </div>
    </div>
  );
}

function ResourceLinks({ activeHref, onNavigate }: NavigationContentProps) {
  const tSite = useCopy();

  return (
    <div className={styles.resourceMenu}>
      {RESOURCE_MENU_GROUPS.map((group) => (
        <div key={group.title} className={styles.resourceGroup}>
          <p className={styles.productGroupTitle}>{tSite(group.title)}</p>
          <ul aria-label={tSite(group.title)} className={styles.resourceList}>
            {group.items.map((item) => {
              const current = activeHref === item.href;
              const external = item.href.startsWith("https://");
              return (
                <li key={item.href} className="min-w-0">
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-description={tSite(
                      external ? "Opens in a new tab" : undefined,
                    )}
                    aria-current={current ? "page" : undefined}
                    className={cn(styles.resourceLink, focusRing)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={styles.resourceName}>
                        {tSite(item.label)}
                        {external && (
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        )}
                      </span>
                      <span className={styles.resourceDescription}>
                        {tSite(item.description)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <aside className={cn(styles.menuGuide, styles.resourceGuide)}>
        <div>
          <p className={styles.menuGuideEyebrow}>{tSite("PyColors")}</p>
          <p className={styles.menuGuideTitle}>
            {tSite("Source you can inspect")}
          </p>
        </div>
        <NavigationLinks
          items={PYCOLORS_NAV_ITEMS}
          activeHref={activeHref}
          onNavigate={onNavigate}
        />
      </aside>
    </div>
  );
}

export function SiteHeader({
  docsLinks = [],
  logo = <Logo showSymbol={false} />,
  desktopActions,
  mobileActions,
  onMobileMenuOpen,
}: SiteHeaderProps) {
  const tSite = useCopy();

  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [openMenu, setOpenMenu] = React.useState<PrimaryMenu | null>(null);
  const desktopNavRef = React.useRef<HTMLElement>(null);
  const productsButtonRef = React.useRef<HTMLButtonElement>(null);
  const resourcesButtonRef = React.useRef<HTMLButtonElement>(null);
  const mobileButtonRef = React.useRef<HTMLButtonElement>(null);
  const resources = [...RESOURCE_NAV_ITEMS, ...docsLinks].filter(
    (item, index, all) =>
      item.href !== starterLink.href &&
      item.href !== "/demo" &&
      !MOBILE_BROWSE_NAV_ITEMS.some((browse) => browse.href === item.href) &&
      all.findIndex((candidate) => candidate.href === item.href) === index,
  );
  const activeProductHref = getMostSpecificActiveHref(pathname, productHrefs);
  const activePrimaryHref = getMostSpecificActiveHref(
    pathname,
    PRIMARY_NAV_ITEMS.flatMap((item) => ("href" in item ? [item.href] : [])),
  );
  const activeResourceHref = getMostSpecificActiveHref(
    pathname,
    [...RESOURCE_MENU_ITEMS, ...PYCOLORS_NAV_ITEMS].map((item) => item.href),
  );
  const activeMobileHref = getMostSpecificActiveHref(pathname, [
    ...productHrefs,
    ...MOBILE_BROWSE_NAV_ITEMS.map((item) => item.href),
    ...resources.map((item) => item.href),
  ]);

  React.useEffect(() => {
    setIsMenuOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  React.useEffect(() => {
    const media = window.matchMedia(DESKTOP_NAV_QUERY);
    const onResize = () => {
      setIsMenuOpen(false);
      setOpenMenu(null);
      if (
        !media.matches &&
        desktopNavRef.current?.contains(document.activeElement) &&
        document.activeElement?.getClientRects().length === 0
      ) {
        mobileButtonRef.current?.focus({ preventScroll: true });
      }
    };
    media.addEventListener("change", onResize);
    return () => media.removeEventListener("change", onResize);
  }, []);

  function onNavigate(event: React.MouseEvent<HTMLAnchorElement>) {
    if (isSameTabNavigation(event)) {
      setOpenMenu(null);
      setIsMenuOpen(false);
    }
  }

  return (
    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <header
        className={cn(
          styles.header,
          "site-frame fixed inset-x-0 top-0 z-50 border-b border-(--site-frame-line) transition-colors duration-200 motion-reduce:transition-none",
        )}
      >
        <div className="relative z-10">
          <a
            href="#content"
            className={cn(
              "sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] rounded-md border border-border-subtle bg-background px-3 py-2 text-sm",
              focusRing,
            )}
          >
            {tSite("Skip to content")}
          </a>
          <Container className={styles.headerFrame}>
            <div className="flex h-(--site-header-row-height) items-center gap-3">
              <div
                className={cn(
                  styles.headerBrand,
                  "flex shrink-0 items-center gap-3",
                )}
              >
                {tSite(logo)}
              </div>
              <nav
                ref={desktopNavRef}
                aria-label={tSite("Primary")}
                className={cn(styles.primaryNavigation, "flex items-center")}
              >
                <Link
                  href={starterLink.href}
                  onClick={onNavigate}
                  aria-label={tSite(starterLink.label)}
                  aria-current={
                    pathname === starterLink.href && openMenu !== "products"
                      ? "page"
                      : undefined
                  }
                  data-active={
                    activePrimaryHref === starterLink.href || undefined
                  }
                  className={cn(
                    styles.primaryLink,
                    styles.starterLink,
                    focusRing,
                  )}
                >
                  <span className={styles.fullStarterLabel}>
                    {tSite(starterLink.label)}
                  </span>
                  <span className={styles.shortStarterLabel}>SaaS</span>
                </Link>
                <div
                  role="group"
                  aria-label={tSite("Products")}
                  className={styles.catalogueLinks}
                >
                  {catalogueLinks.map(({ href, label }) => (
                    <Link
                      key={href}
                      href={href}
                      prefetch={false}
                      onClick={onNavigate}
                      aria-current={
                        pathname === href && openMenu !== "products"
                          ? "page"
                          : undefined
                      }
                      className={cn(styles.primaryLink, focusRing)}
                    >
                      {tSite(label)}
                    </Link>
                  ))}
                </div>
                {desktopNavItems.map((item) =>
                  "href" in item ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={
                        activePrimaryHref === item.href ? "page" : undefined
                      }
                      className={cn(styles.primaryLink, focusRing)}
                    >
                      {tSite(item.label)}
                    </Link>
                  ) : (
                    <DesktopNavigationMenu
                      key={item.menu}
                      menu={item.menu}
                      label={tSite(item.label)}
                      open={openMenu === item.menu}
                      active={
                        item.menu === "products"
                          ? Boolean(activeProductHref && !activePrimaryHref)
                          : Boolean(activeResourceHref)
                      }
                      triggerRef={
                        item.menu === "products"
                          ? productsButtonRef
                          : resourcesButtonRef
                      }
                      onOpenChange={(open) =>
                        setOpenMenu((current) =>
                          open
                            ? item.menu
                            : current === item.menu
                              ? null
                              : current,
                        )
                      }
                    >
                      {item.menu === "products" ? (
                        <div className={styles.menuBody}>
                          <div className={styles.productMenu}>
                            <ProductGroups
                              activeHref={activeProductHref}
                              onNavigate={onNavigate}
                            />
                            <aside
                              className={cn(
                                styles.menuGuide,
                                styles.productGuide,
                              )}
                            >
                              <div>
                                <p className={styles.menuGuideEyebrow}>
                                  {tSite("One shared design system.")}
                                </p>
                                <p className={styles.menuGuideTitle}>
                                  {tSite("Choose your starting point")}
                                </p>
                              </div>
                              <NavigationLinks
                                items={PRODUCT_MENU_SECONDARY_ITEMS}
                                activeHref={activeProductHref}
                                onNavigate={onNavigate}
                              />
                            </aside>
                          </div>
                        </div>
                      ) : (
                        <div className={styles.menuBody}>
                          <ResourceLinks
                            activeHref={activeResourceHref}
                            onNavigate={onNavigate}
                          />
                        </div>
                      )}
                    </DesktopNavigationMenu>
                  ),
                )}
              </nav>
              <div
                className={cn(
                  styles.headerActions,
                  "ml-auto flex shrink-0 items-center",
                )}
              >
                <div className={styles.preferences}>
                  <HeaderAppearanceMenu />
                  <LanguageSwitcher />
                </div>
                <div className="hidden items-center gap-2 lg:flex">
                  {tSite(desktopActions)}
                  <Button
                    asChild
                    size="default"
                    className="site-primary-action rounded-md font-medium"
                  >
                    <Link href="/demo">{tSite("Explore the demos")}</Link>
                  </Button>
                </div>
                <div className="flex items-center gap-2 lg:hidden">
                  {tSite(mobileActions)}
                  <SheetTrigger asChild>
                    <button
                      type="button"
                      ref={mobileButtonRef}
                      aria-label={tSite("Open navigation menu")}
                      onClick={onMobileMenuOpen}
                      className={cn(
                        styles.mobileTrigger,
                        "inline-flex size-11 items-center justify-center",
                        focusRing,
                      )}
                    >
                      <Menu
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={1.5}
                      />
                    </button>
                  </SheetTrigger>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </header>
      <div
        className={styles.pageBackdrop}
        hidden={openMenu === null}
        aria-hidden="true"
        data-slot="navigation-backdrop"
      />
      <SheetContent
        // The app's generic dialog CSS adds an offset and rounded corners.
        // This navigation sheet must cover the viewport at every text size.
        style={{ top: 0, borderRadius: 0 }}
        aria-modal="true"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          if (window.matchMedia(DESKTOP_NAV_QUERY).matches) {
            event.preventDefault();
            productsButtonRef.current?.focus({ preventScroll: true });
          }
        }}
        className={cn(
          styles.mobileSheet,
          "inset-0 flex h-dvh w-full flex-col gap-0 overflow-hidden border-0 bg-background p-0 shadow-none transition-none [&>button]:right-3 [&>button]:flex [&>button]:size-11 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-md",
        )}
      >
        <div className="flex min-h-(--site-header-height) shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border-subtle py-1.5 pl-4 pr-16">
          <SheetTitle className="min-w-0 flex-1 basis-32 text-base">
            {tSite("Explore PyColors")}
          </SheetTitle>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <nav aria-label={tSite("Products")}>
            <Link
              href={starterLink.href}
              onClick={onNavigate}
              aria-current={pathname === starterLink.href ? "page" : undefined}
              className={cn(styles.secondaryLink, "mb-3", focusRing)}
            >
              {tSite(starterLink.label)}
            </Link>
            <ProductGroups
              activeHref={activeMobileHref}
              onNavigate={onNavigate}
            />
          </nav>
          <nav
            aria-label={tSite("Compare and browse")}
            className="mt-4 border-t border-border-subtle pt-3"
          >
            <NavigationLinks
              items={MOBILE_BROWSE_NAV_ITEMS}
              activeHref={activeMobileHref}
              onNavigate={onNavigate}
            />
          </nav>
          <nav
            aria-label={tSite("Resources")}
            className="mt-4 border-t border-border-subtle pt-4"
          >
            <p className="mb-2 px-2.5 text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase">
              {tSite("Resources")}
            </p>
            <NavigationLinks
              items={resources}
              activeHref={activeMobileHref}
              onNavigate={onNavigate}
            />
          </nav>
        </div>
        <div className="shrink-0 border-t border-border-subtle px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
          <Button
            asChild
            className="site-primary-action h-auto w-full whitespace-normal rounded-md text-center"
          >
            <Link
              href="/demo"
              onClick={onNavigate}
              aria-current={pathname === "/demo" ? "page" : undefined}
            >
              {tSite("Explore the demos")}
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
