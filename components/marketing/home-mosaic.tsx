import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { KITEBASE } from "@/lib/products/kitebase";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import styles from "./home-mosaic.module.css";

type Capture = Readonly<{
  light: string;
  dark?: string;
  width: number;
  height: number;
}>;

type Card = Readonly<{ product: string; href: string; capture: Capture }>;

const wide = (light: string, dark?: string): Capture => ({
  light,
  dark,
  width: 1600,
  height: 1000,
});

function mosaicColumns(locale: string): Card[][] {
  const pro = {
    product: PRODUCT_DISPLAY["starter-pro"].name,
    href: "/starters/pro",
  };
  const free = { product: "PyColors Starter Free", href: "/starters/free" };
  const blocks = { product: "Blocks", href: "/blocks" };
  const projects = {
    product: "PyColors UI Pro · Projects",
    href: "/ui-pro/projects",
  };
  const landing = {
    product: "NA-AI Landing",
    href: "/templates/na-ai-landing",
  };
  const theme = { product: "Theme Builder", href: "/tools/theme-builder" };
  const kitebase = {
    product: "Kitebase · Free template",
    href: KITEBASE.href,
  };
  const kitebaseCapture = (page: "landing" | "pricing"): Capture => ({
    ...KITEBASE.captures[page],
    width: KITEBASE.captures.width,
    height: KITEBASE.captures.height,
  });
  const mobile = {
    product: PRODUCT_DISPLAY["starter-pro-mobile"].name,
    href: "/starters/mobile",
  };
  const block = (name: string, width = 960, height = 582) => ({
    light: `/images/blocks/${name}-${locale}-light.webp`,
    dark: `/images/blocks/${name}-${locale}-dark.webp`,
    width,
    height,
  });
  const free16 = (name: string) =>
    wide(
      `/images/starters/free/product-preview/${name}-light.png`,
      `/images/starters/free/product-preview/${name}-dark.png`,
    );

  return [
    [
      {
        ...pro,
        capture: {
          light: "/images/starters/pro/web-dashboard-landscape-light.webp",
          dark: "/images/starters/pro/web-dashboard-landscape-dark.webp",
          width: 1440,
          height: 1000,
        },
      },
      { ...blocks, capture: block("pricing-plans") },
      { ...free, capture: free16("projects") },
    ],
    [
      {
        ...landing,
        capture: {
          light: "/templates/na-ai/landing-light.webp",
          dark: "/templates/na-ai/landing-dark.webp",
          width: 1440,
          height: 960,
        },
      },
      {
        ...pro,
        capture: {
          light: "/images/starters/pro/web-login-portrait-light.webp",
          dark: "/images/starters/pro/web-login-portrait-dark.webp",
          width: 390,
          height: 844,
        },
      },
      {
        ...projects,
        capture: {
          light: "/images/ui-pro/project-board.webp",
          width: 1440,
          height: 900,
        },
      },
    ],
    [
      { ...free, capture: free16("dashboard") },
      { ...blocks, capture: block("onboarding-checklist", 1164, 836) },
      {
        ...pro,
        capture: {
          light: "/images/starters/pro/billing-emerald-2x.png",
          width: 2880,
          height: 2000,
        },
      },
    ],
    [
      {
        ...theme,
        capture: {
          light: `/images/marketing/product-captures/theme-builder-${locale}-light.webp`,
          dark: `/images/marketing/product-captures/theme-builder-${locale}-dark.webp`,
          width: 1200,
          height: 1022,
        },
      },
      {
        ...pro,
        capture: {
          light: "/images/starters/pro/demo-dashboard-indigo-light-2x.png",
          dark: "/images/starters/pro/demo-dashboard-indigo-dark-2x.png",
          width: 2880,
          height: 2000,
        },
      },
      { ...blocks, capture: block("stats-overview") },
      { ...kitebase, capture: kitebaseCapture("landing") },
    ],
    [
      {
        ...mobile,
        capture: {
          light: "/images/starters/mobile/native-ios.webp",
          width: 750,
          height: 1631,
        },
      },
      {
        ...landing,
        capture: {
          light: "/templates/na-ai/ask-ai-light.webp",
          dark: "/templates/na-ai/ask-ai-dark.webp",
          width: 1440,
          height: 960,
        },
      },
      {
        ...landing,
        capture: {
          light: "/templates/na-ai/pricing-page-light.webp",
          dark: "/templates/na-ai/pricing-page-dark.webp",
          width: 1440,
          height: 960,
        },
      },
    ],
    [
      {
        ...pro,
        capture: {
          light: "/images/starters/pro/pricing-cyan-2x.png",
          width: 2880,
          height: 2000,
        },
      },
      { ...blocks, capture: block("sign-in") },
      { ...kitebase, capture: kitebaseCapture("pricing") },
      {
        ...projects,
        capture: {
          light: "/images/ui-pro/project-overview-card.webp",
          width: 1440,
          height: 1060,
        },
      },
    ],
  ];
}

function MosaicCard({
  card,
  copy,
  eager,
}: Readonly<{ card: Card; copy: boolean; eager: boolean }>) {
  const tSite = useCopy();
  const { capture } = card;
  const image = {
    alt: "",
    width: capture.width,
    height: capture.height,
    sizes:
      "(min-width: 91.5rem) 220px, (min-width: 64rem) 16vw, (min-width: 48rem) 25vw, 50vw",
    quality: 100,
    loading: eager && !copy ? ("eager" as const) : ("lazy" as const),
  };
  return (
    <li className={styles.item}>
      <Link
        href={card.href}
        prefetch={false}
        className={styles.card}
        tabIndex={copy ? -1 : undefined}
      >
        <span className={styles.media}>
          <Image
            {...image}
            src={capture.light}
            className={capture.dark ? "block dark:hidden" : "block"}
          />
          {capture.dark ? (
            <Image
              {...image}
              src={capture.dark}
              className="hidden dark:block"
            />
          ) : null}
        </span>
        <span className={styles.label}>
          {tSite(card.product)}
          <ArrowUpRight aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

/**
 * A wall of real product captures. Columns drift in alternating directions
 * with a CSS-only loop: the second copy of each column is hidden from
 * assistive technology and the tab order. Reduced motion shows a still grid.
 */
export function HomeMosaic() {
  const tSite = useCopy();
  const columns = mosaicColumns(tSite.locale);
  return (
    <nav
      id="home-product-mosaic"
      aria-label={tSite("Product previews")}
      className={styles.mosaic}
    >
      <div className={styles.wall}>
        {columns.map((cards, column) => (
          <div key={column} className={styles.column} data-column={column}>
            <div className={styles.track}>
              <ul className={styles.list}>
                {cards.map((card, index) => (
                  <MosaicCard
                    key={`${card.href}-${index}`}
                    card={card}
                    copy={false}
                    eager={index === 0}
                  />
                ))}
              </ul>
              <ul className={styles.list} aria-hidden="true">
                {cards.map((card, index) => (
                  <MosaicCard
                    key={`${card.href}-${index}`}
                    card={card}
                    copy
                    eager={false}
                  />
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}
