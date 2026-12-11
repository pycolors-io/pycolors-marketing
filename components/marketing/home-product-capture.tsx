import Image from "next/image";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  getProductPreviewAddress,
  PRODUCT_PREVIEW_MEDIA,
} from "@/lib/products/product-preview-media";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { ProductDeviceFrame } from "./product-device-frame";
import { ProductOfferCapture } from "./product-offer-capture";
import styles from "./home.module.css";

export type HomeProductId =
  | keyof typeof PRODUCT_PREVIEW_MEDIA
  | "ui"
  | "blocks"
  | "mobile"
  | "fullstack"
  | "theme-builder";

const capturePaths = {
  "starter-pro": PRODUCT_DISPLAY["starter-pro"].href,
  "starter-free": "/starters/free",
  "na-ai-landing": PRODUCT_DISPLAY["na-ai-landing"].href,
  ui: "/ui/components",
  blocks: "/blocks",
  "theme-builder": "/tools/theme-builder",
} as const;

export function HomeProductCapture({
  product,
  sizes,
  thumbnail = false,
}: {
  product: HomeProductId;
  sizes: string;
  thumbnail?: boolean;
}) {
  const t = useCopy();
  const { locale } = t;
  if (product === "mobile" || product === "fullstack")
    return (
      <div className={styles.productCapture} data-home-capture={product}>
        <ProductOfferCapture
          product={
            product === "mobile"
              ? "starter-pro-mobile"
              : "starter-pro-fullstack"
          }
          sizes={sizes}
          browserAddress={
            product === "fullstack"
              ? getProductPreviewAddress(
                  PRODUCT_DISPLAY["starter-pro-fullstack"].href,
                  locale,
                )
              : undefined
          }
        />
      </div>
    );
  const captures = {
    ...PRODUCT_PREVIEW_MEDIA,
    ui: {
      light: `/images/marketing/product-captures/ui-playground-${locale}-light.webp`,
      dark: `/images/marketing/product-captures/ui-playground-${locale}-dark.webp`,
      alt: "Component playground",
    },
    blocks: {
      light: `/images/blocks/onboarding-checklist-${locale}-light.webp`,
      dark: `/images/blocks/onboarding-checklist-${locale}-dark.webp`,
      alt: "Onboarding checklist",
    },
    "theme-builder": {
      light: `/images/marketing/product-captures/theme-builder-${locale}-light.webp`,
      dark: `/images/marketing/product-captures/theme-builder-${locale}-dark.webp`,
      alt: "Partner program",
    },
  };
  const media = captures[product];

  const images = (
    <>
      <Image
        src={media.light}
        alt={t(media.alt)}
        fill
        sizes={sizes}
        className="dark:hidden"
      />
      <Image
        src={media.dark}
        alt={t(media.alt)}
        fill
        sizes={sizes}
        className="hidden dark:block"
      />
    </>
  );
  return thumbnail ? (
    <span className={styles.productCapture} data-home-capture={product}>
      {images}
    </span>
  ) : (
    <div className={styles.productCapture} data-home-capture={product}>
      <ProductDeviceFrame
        device="browser"
        appearance="safari"
        label={getProductPreviewAddress(capturePaths[product], locale)}
      >
        {images}
      </ProductDeviceFrame>
    </div>
  );
}
