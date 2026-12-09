"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { usePathname } from "@/lib/i18n/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu } from "lucide-react";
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
  PRODUCT_MENU_FEATURE,
  PRODUCT_MENU_GROUPS,
  PRODUCT_MENU_QUICK_LINKS,
  PRODUCT_MENU_SECONDARY_ITEMS,
  PYCOLORS_NAV_ITEMS,
  RESOURCE_MENU_GROUPS,
  RESOURCE_MENU_ITEMS,
  RESOURCE_NAV_ITEMS,
  type PrimaryMenu,
  type PrimaryNavItem,
  type ProductMenuGroupItem,
  type ResourceMenuItem,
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
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Panels opened within this delay after another one closed morph from it.
const MORPH_WINDOW_MS = 300;
const PANEL_VIEWPORT_MARGIN = 16;
const [starterLink, ...menuNavItems] = PRIMARY_NAV_ITEMS;
// Vercel-style desktop bar: four entries. Starters, components, blocks and
// templates stay one click away in the Products menu and the mobile sheet.
const desktopOrder = ["products", "/docs", "resources", "/pricing"];
const desktopNavItems = [...menuNavItems].sort(
  (a, b) =>
    desktopOrder.indexOf("href" in a ? a.href : a.menu) -
    desktopOrder.indexOf("href" in b ? b.href : b.menu),
);
const productHrefs = [
  ...PRODUCT_MENU_GROUPS.flatMap((group) =>
    group.items.flatMap((item) => [item, ...(item.links ?? [])]),
  ),
  ...PRODUCT_MENU_SECONDARY_ITEMS,
  ...PRODUCT_MENU_QUICK_LINKS,
].map((item) => item.href);
const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function isPageScrolled() {
  return window.scrollY > 0;
}

function getMostSpecificActiveHref(pathname: string | null, hrefs: string[]) {
  if (!pathname) return null;
  return (
    hrefs
      .filter(
        (href) =>
          href.startsWith("/") &&
          !href.includes("#") &&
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

function isExternal(href: string) {
  return href.startsWith("https://");
}

type NavigationContentProps = Readonly<{
  activeHref: string | null;
  onNavigate: React.MouseEventHandler<HTMLAnchorElement>;
}>;

/** One item format for every menu entry: icon, name, badge and description. */
function MenuLink({
  item,
  activeHref,
  onNavigate,
  compact = false,
}: NavigationContentProps &
  Readonly<{
    item: (ProductMenuGroupItem | ResourceMenuItem) &
      Partial<Pick<ProductMenuGroupItem, "badge" | "shortLabel">>;
    compact?: boolean;
  }>) {
  const tSite = useCopy();
  const external = isExternal(item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-description={tSite(external ? "Opens in a new tab" : undefined)}
      aria-current={activeHref === item.href ? "page" : undefined}
      className={cn(styles.menuLink, focusRing)}
    >
      <span className={styles.menuIcon} aria-hidden="true">
        <Icon strokeWidth={1.5} />
      </span>
      <span className={styles.menuCopy}>
        <span className={styles.menuTitle}>
          <span className={styles.menuName}>
            {item.shortLabel ? (
              <>
                <span className="sr-only">{tSite(item.label)}</span>
                <span aria-hidden="true">{tSite(item.shortLabel)}</span>
              </>
            ) : (
              tSite(item.label)
            )}
            {external && (
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-3"
              />
            )}
          </span>{" "}
          {item.badge ? (
            <span
              className={
                item.badge.kind === "price"
                  ? styles.menuPrice
                  : styles.menuStatus
              }
            >
              {tSite(item.badge.label)}
            </span>
          ) : null}
        </span>
        {compact ? null : (
          <>
            {" "}
            <span className={styles.menuDescription}>
              {tSite(item.description)}
            </span>
          </>
        )}
      </span>
    </Link>
  );
}

function ProductGroups({
  activeHref,
  onNavigate,
  compact = false,
}: NavigationContentProps & Readonly<{ compact?: boolean }>) {
  const tSite = useCopy();

  return PRODUCT_MENU_GROUPS.map((group) => (
    <div key={group.title} className={styles.menuGroup}>
      <p className={styles.menuGroupTitle}>{tSite(group.title)}</p>
      <ul aria-label={tSite(group.title)} className={styles.menuList}>
        {group.items.map((item) => (
          <li key={item.href} className="min-w-0">
            <MenuLink
              item={item}
              activeHref={activeHref}
              onNavigate={onNavigate}
              compact={compact}
            />
            {item.links ? (
              <ul
                aria-label={tSite(item.label)}
                className={styles.menuSubLinks}
              >
                {item.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      aria-current={
                        activeHref === link.href ? "page" : undefined
                      }
                      className={cn(styles.menuSubLink, focusRing)}
                    >
                      {tSite(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  ));
}

function ProductFeature({ activeHref, onNavigate }: NavigationContentProps) {
  const tSite = useCopy();
  const { image } = PRODUCT_MENU_FEATURE;
  const imageProps = {
    alt: "",
    width: image.width,
    height: image.height,
    sizes: "13rem",
  } as const;

  return (
    <aside className={styles.feature}>
      <div className={styles.featureMedia}>
        <Image
          {...imageProps}
          src={image.light}
          className={styles.featureLight}
        />
        <Image
          {...imageProps}
          src={image.dark}
          className={styles.featureDark}
        />
      </div>
      <p className={styles.featureTitle}>{tSite(PRODUCT_MENU_FEATURE.title)}</p>
      <p className={styles.featureDescription}>
        {tSite(PRODUCT_MENU_FEATURE.description)}
      </p>
      {PRODUCT_MENU_SECONDARY_ITEMS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          aria-current={activeHref === link.href ? "page" : undefined}
          className={cn(styles.featureLink, focusRing)}
        >
          {tSite(link.label)}
          <ArrowRight aria-hidden="true" strokeWidth={1.5} />
        </Link>
      ))}
    </aside>
  );
}

function NavigationLinks({
  items,
  activeHref,
  onNavigate,
  className,
}: NavigationContentProps &
  Readonly<{ items: PrimaryNavItem[]; className?: string }>) {
  const tSite = useCopy();

  return (
    <ul className={cn(styles.secondaryLinks, className)}>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            onClick={onNavigate}
            target={isExternal(item.href) ? "_blank" : undefined}
            aria-description={tSite(
              isExternal(item.href) ? "Opens in a new tab" : undefined,
            )}
            rel={isExternal(item.href) ? "noreferrer noopener" : undefined}
            aria-current={activeHref === item.href ? "page" : undefined}
            className={cn(styles.secondaryLink, focusRing)}
          >
            {tSite(item.label)}
            {isExternal(item.href) && (
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-3"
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
  switchImmediately,
  onOpenChange,
  triggerRef,
  children,
}: Readonly<{
  menu: PrimaryMenu;
  label: string;
  open: boolean;
  active: boolean;
  switchImmediately: boolean;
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
    switchImmediately,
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
      <div
        ref={panelRef}
        id={panelId}
        hidden={!open}
        data-menu-panel={menu}
        className={styles.panel}
      >
        <div className={styles.panelSurface}>
          <div className={styles.panelContent}>{tSite(children)}</div>
        </div>
      </div>
    </div>
  );
}

function ResourceLinks({ activeHref, onNavigate }: NavigationContentProps) {
  const tSite = useCopy();

  return (
    <div className={styles.resourceMenu}>
      <div className={styles.resourceGroups}>
        {RESOURCE_MENU_GROUPS.map((group) => (
          <div key={group.title} className={styles.menuGroup}>
            <p className={styles.menuGroupTitle}>{tSite(group.title)}</p>
            <ul aria-label={tSite(group.title)} className={styles.menuList}>
              {group.items.map((item) => (
                <li key={item.href} className="min-w-0">
                  <MenuLink
                    item={item}
                    activeHref={activeHref}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <aside className={styles.menuFooter}>
        <p className={styles.menuGroupTitle}>{tSite("Company")}</p>
        <NavigationLinks
          items={PYCOLORS_NAV_ITEMS}
          activeHref={activeHref}
          onNavigate={onNavigate}
        />
      </aside>
    </div>
  );
}

function MobileSection({
  title,
  defaultOpen,
  children,
}: Readonly<{
  title: string;
  defaultOpen: boolean;
  children: React.ReactNode;
}>) {
  const tSite = useCopy();
  const [open, setOpen] = React.useState(defaultOpen);
  const contentId = React.useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
        className={cn(styles.mobileSectionTrigger, focusRing)}
      >
        {tSite(title)}
        <ChevronDown aria-hidden="true" className={styles.disclosureChevron} />
      </button>
      <div id={contentId} hidden={!open} className={styles.mobileSectionBody}>
        {children}
      </div>
    </>
  );
}

export function SiteHeader({
  docsLinks = [],
  logo = <Logo />,
  desktopActions,
  mobileActions,
  onMobileMenuOpen,
}: SiteHeaderProps) {
  const tSite = useCopy();

  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [openMenu, setOpenMenu] = React.useState<PrimaryMenu | null>(null);
  const isScrolled = React.useSyncExternalStore(
    subscribeToScroll,
    isPageScrolled,
    () => false,
  );
  const desktopNavRef = React.useRef<HTMLElement>(null);
  const productsButtonRef = React.useRef<HTMLButtonElement>(null);
  const resourcesButtonRef = React.useRef<HTMLButtonElement>(null);
  const mobileButtonRef = React.useRef<HTMLButtonElement>(null);
  const lastPanelRef = React.useRef<{
    rect: DOMRect;
    closedAt: number | null;
  } | null>(null);
  const mobileExcluded = new Set([
    starterLink.href,
    "/demo",
    ...productHrefs,
    ...MOBILE_BROWSE_NAV_ITEMS.map((item) => item.href),
  ]);
  const mobileResources = RESOURCE_MENU_ITEMS.filter(
    (item) => !mobileExcluded.has(item.href),
  );
  const mobileResourceLinks = [...RESOURCE_NAV_ITEMS, ...docsLinks].filter(
    (item, index, all) =>
      !mobileExcluded.has(item.href) &&
      !mobileResources.some((resource) => resource.href === item.href) &&
      all.findIndex((candidate) => candidate.href === item.href) === index,
  );
  const activeProductHref = getMostSpecificActiveHref(pathname, productHrefs);
  const activePrimaryHref = getMostSpecificActiveHref(
    pathname,
    desktopNavItems.flatMap((item) => ("href" in item ? [item.href] : [])),
  );
  const activeResourceHref = getMostSpecificActiveHref(
    pathname,
    [...RESOURCE_MENU_ITEMS, ...PYCOLORS_NAV_ITEMS].map((item) => item.href),
  );
  const activeMobileHref = getMostSpecificActiveHref(pathname, [
    ...productHrefs,
    ...MOBILE_BROWSE_NAV_ITEMS.map((item) => item.href),
    ...mobileResources.map((item) => item.href),
    ...mobileResourceLinks.map((item) => item.href),
  ]);
  const mobileResourcesCurrent = [
    ...mobileResources,
    ...mobileResourceLinks,
  ].some((item) => item.href === activeMobileHref);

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

  // Floating panels sit centred under their trigger, inside the viewport.
  // Switching menus morphs the card from the previous panel's geometry.
  React.useLayoutEffect(() => {
    const trigger =
      openMenu === "products"
        ? productsButtonRef.current
        : openMenu === "resources"
          ? resourcesButtonRef.current
          : null;
    const panel = openMenu
      ? desktopNavRef.current?.querySelector<HTMLElement>(
          `[data-menu-panel="${openMenu}"]`,
        )
      : null;
    if (!trigger || !panel) {
      if (lastPanelRef.current && lastPanelRef.current.closedAt === null)
        lastPanelRef.current.closedAt = performance.now();
      return;
    }
    const surface = panel.firstElementChild as HTMLElement | null;
    const place = () => {
      const triggerRect = trigger.getBoundingClientRect();
      const viewport = document.documentElement.clientWidth;
      const width = panel.offsetWidth;
      // The wide Products card centres on the page; narrower cards follow
      // their trigger.
      const centred =
        openMenu === "products"
          ? (viewport - width) / 2
          : triggerRect.left + triggerRect.width / 2 - width / 2;
      const left = Math.max(
        PANEL_VIEWPORT_MARGIN,
        Math.min(centred, viewport - PANEL_VIEWPORT_MARGIN - width),
      );
      panel.style.left = `${Math.round(left)}px`;
    };
    place();
    const previous = lastPanelRef.current;
    const next = surface?.getBoundingClientRect();
    if (
      surface &&
      next &&
      previous &&
      (previous.closedAt === null ||
        performance.now() - previous.closedAt < MORPH_WINDOW_MS) &&
      previous.rect.width > 0 &&
      typeof surface.animate === "function" &&
      !window.matchMedia(REDUCED_MOTION_QUERY).matches
    ) {
      panel.dataset.morph = "true";
      surface.animate(
        [
          {
            transform: `translateX(${previous.rect.left - next.left}px)`,
            width: `${previous.rect.width}px`,
            height: `${previous.rect.height}px`,
          },
          {
            transform: "translateX(0)",
            width: `${next.width}px`,
            height: `${next.height}px`,
          },
        ],
        { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      ).onfinish = () => delete panel.dataset.morph;
    }
    if (next) lastPanelRef.current = { rect: next, closedAt: null };
    const remember = () => {
      if (surface)
        lastPanelRef.current = {
          rect: surface.getBoundingClientRect(),
          closedAt: null,
        };
    };
    const onResize = () => {
      place();
      remember();
    };
    window.addEventListener("resize", onResize);
    const observer =
      typeof ResizeObserver === "undefined" || !surface
        ? null
        : new ResizeObserver(onResize);
    if (surface) observer?.observe(surface);
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      delete panel.dataset.morph;
    };
  }, [openMenu]);

  function onNavigate(event: React.MouseEvent<HTMLAnchorElement>) {
    if (isSameTabNavigation(event)) {
      setOpenMenu(null);
      setIsMenuOpen(false);
    }
  }

  return (
    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <header
        data-scrolled={isScrolled || undefined}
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
                          : Boolean(activeResourceHref && !activePrimaryHref)
                      }
                      switchImmediately={
                        openMenu !== null && openMenu !== item.menu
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
                        <div className={styles.productMenu}>
                          <ProductGroups
                            activeHref={activeProductHref}
                            onNavigate={onNavigate}
                          />
                          <ProductFeature
                            activeHref={activeProductHref}
                            onNavigate={onNavigate}
                          />
                          <aside
                            className={cn(
                              styles.menuFooter,
                              styles.productFooter,
                            )}
                          >
                            <p className={styles.menuGroupTitle}>
                              {tSite("Quick links")}
                            </p>
                            <NavigationLinks
                              items={PRODUCT_MENU_QUICK_LINKS}
                              activeHref={activeProductHref}
                              onNavigate={onNavigate}
                            />
                          </aside>
                        </div>
                      ) : (
                        <ResourceLinks
                          activeHref={activeResourceHref}
                          onNavigate={onNavigate}
                        />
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
                    className="site-primary-action rounded-full font-medium"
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
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2">
          <nav aria-label={tSite("Products")} className={styles.mobileSection}>
            <MobileSection
              title="Products"
              defaultOpen={Boolean(
                activeMobileHref && productHrefs.includes(activeMobileHref),
              )}
            >
              <ProductGroups
                activeHref={activeMobileHref}
                onNavigate={onNavigate}
                compact
              />
              <NavigationLinks
                items={PRODUCT_MENU_QUICK_LINKS}
                activeHref={activeMobileHref}
                onNavigate={onNavigate}
                className={styles.mobileCompanyLinks}
              />
            </MobileSection>
          </nav>
          <nav aria-label={tSite("Resources")} className={styles.mobileSection}>
            <MobileSection
              title="Resources"
              defaultOpen={mobileResourcesCurrent}
            >
              <ul className={styles.menuList}>
                {mobileResources.map((item) => (
                  <li key={item.href} className="min-w-0">
                    <MenuLink
                      item={item}
                      activeHref={activeMobileHref}
                      onNavigate={onNavigate}
                      compact
                    />
                  </li>
                ))}
              </ul>
              <NavigationLinks
                items={mobileResourceLinks}
                activeHref={activeMobileHref}
                onNavigate={onNavigate}
                className={styles.mobileCompanyLinks}
              />
            </MobileSection>
          </nav>
          <nav
            aria-label={tSite("Compare and browse")}
            className={styles.mobileSection}
          >
            <NavigationLinks
              items={MOBILE_BROWSE_NAV_ITEMS}
              activeHref={activeMobileHref}
              onNavigate={onNavigate}
            />
          </nav>
        </div>
        <div className={styles.mobileActions}>
          <Button
            asChild
            className="site-primary-action h-auto w-full whitespace-normal rounded-full text-center"
          >
            <Link
              href="/demo"
              onClick={onNavigate}
              aria-current={pathname === "/demo" ? "page" : undefined}
            >
              {tSite("Explore the demos")}
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-auto w-full whitespace-normal rounded-full text-center"
          >
            {/* The Products section already marks the current Starter Pro page. */}
            <Link href="/starters/pro" onClick={onNavigate}>
              {tSite("Starter Pro")}
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
