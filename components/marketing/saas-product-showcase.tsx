import Image from "next/image";
import { useCopy } from "@/lib/i18n/use-copy";
import { ProductDeviceFrame } from "./product-device-frame";
import {
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "@/lib/products/product-preview-media";
import styles from "./saas-product-showcase.module.css";

type Capture = {
  light: string;
  dark?: string;
  width: number;
  height: number;
  hasSystemBar?: boolean;
};

const webDashboard = {
  light: "/images/starters/pro/web-dashboard-portrait-light.webp",
  dark: "/images/starters/pro/web-dashboard-portrait-dark.webp",
  width: 390,
  height: 844,
};
const webLogin = {
  light: "/images/starters/pro/web-login-portrait-light.webp",
  dark: "/images/starters/pro/web-login-portrait-dark.webp",
  width: 390,
  height: 844,
};
const nativeWelcome = {
  light: MOBILE_WELCOME_CAPTURE,
  width: 750,
  height: 1631,
  hasSystemBar: true,
};

type Composition = {
  description: string;
  desktop?: Capture;
  rear?: Capture;
  front: Capture;
};

const compositions = {
  web: {
    description: "Starter Pro Web dashboard on desktop and phone.",
    desktop: {
      light: "/images/starters/pro/web-dashboard-landscape-light.webp",
      dark: "/images/starters/pro/web-dashboard-landscape-dark.webp",
      width: 1440,
      height: 1000,
    },
    rear: webLogin,
    front: webDashboard,
  },
  demo: {
    description:
      "Starter Pro Web demo on desktop with its responsive interface on a phone.",
    desktop: {
      light: "/images/starters/pro/demo-dashboard-indigo-light-2x.png",
      dark: "/images/starters/pro/demo-dashboard-indigo-dark-2x.png",
      width: 2880,
      height: 2000,
    },
    rear: webLogin,
    front: webDashboard,
  },
  fullstack: {
    description:
      "Starter Pro Fullstack with the Web project workspace and the native iOS welcome screen.",
    desktop: { light: WEB_PROJECT_CAPTURE, width: 2880, height: 2000 },
    rear: webDashboard,
    front: nativeWelcome,
  },
  mobile: {
    description: "Starter Pro Mobile welcome screen on the iOS simulator",
    front: nativeWelcome,
  },
  free: {
    description:
      "Starter Free dashboard on desktop and phone with sample data.",
    desktop: {
      ...PRODUCT_PREVIEW_MEDIA["starter-free"],
      width: 1600,
      height: 1000,
    },
    front: {
      light:
        "/images/starters/free/product-preview/dashboard-portrait-light.webp",
      dark: "/images/starters/free/product-preview/dashboard-portrait-dark.webp",
      width: 390,
      height: 844,
    },
  },
} satisfies Record<string, Composition>;

function Screen({
  capture,
  sizes,
  priority,
}: {
  capture: Capture;
  sizes: string;
  priority?: boolean;
}) {
  // CSS follows the saved site theme. Lazy loading lets the browser skip the
  // hidden theme image, including when a visitor overrides the system mode.
  const props = {
    alt: "",
    width: capture.width,
    height: capture.height,
    sizes,
    quality: 100,
    loading: "lazy",
    fetchPriority: priority ? "high" : "auto",
    unoptimized: capture.light.endsWith(".webp"),
  } as const;
  return (
    <>
      <Image
        {...props}
        src={capture.light}
        className={capture.dark ? styles.light : undefined}
      />
      {capture.dark && (
        <Image {...props} src={capture.dark} className={styles.dark} />
      )}
    </>
  );
}

export function SaasProductShowcase({
  product,
  sizes,
  priority,
  showRearPhone = true,
  browserAddress,
}: {
  product: keyof typeof compositions;
  showRearPhone?: boolean;
  sizes: string;
  priority?: boolean;
  browserAddress?: string;
}) {
  const t = useCopy();
  const view: Composition = compositions[product];
  const phoneSizes = "(min-width: 1280px) 260px, (min-width: 640px) 20vw, 31vw";
  return (
    <div
      className={styles.stage}
      data-saas-showcase={product}
      data-mono-accent={product === "demo" ? "web" : product}
      role="img"
      aria-label={t(view.description)}
    >
      <div className={styles.scene} aria-hidden="true">
        {view.desktop && (
          <div
            className={styles.browser}
            data-device="desktop"
            data-safari={browserAddress ? "" : undefined}
          >
            <ProductDeviceFrame
              device={browserAddress ? "browser" : "laptop"}
              appearance={browserAddress ? "safari" : undefined}
              label={browserAddress}
            >
              {!browserAddress && <div className={styles.browserBar} />}
              <Screen
                capture={view.desktop}
                sizes={sizes}
                priority={priority}
              />
            </ProductDeviceFrame>
          </div>
        )}
        {showRearPhone && view.rear && (
          <div className={styles.phone} data-device="rear-phone">
            <Screen capture={view.rear} sizes={phoneSizes} />
          </div>
        )}
        <div className={styles.phone} data-device="front-phone">
          <ProductDeviceFrame
            device="phone"
            hasSystemBar={view.front.hasSystemBar}
          >
            <Screen
              capture={view.front}
              sizes={
                view.desktop ? phoneSizes : "(min-width: 768px) 300px, 55vw"
              }
              priority={!view.desktop && priority}
            />
          </ProductDeviceFrame>
        </div>
      </div>
    </div>
  );
}
