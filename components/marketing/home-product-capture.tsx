import Image from "next/image";
import { useCopy } from "@/lib/i18n/use-copy";
import { PRODUCT_PREVIEW_MEDIA } from "@/lib/products/product-preview-media";
import { ProductOfferCapture } from "./product-offer-capture";
import styles from "./home.module.css";

export type HomeProductId =
  | keyof typeof PRODUCT_PREVIEW_MEDIA
  | "ui"
  | "blocks"
  | "mobile"
  | "fullstack"
  | "theme-builder";

export function HomeProductCapture({
  product,
  sizes,
}: {
  product: HomeProductId;
  sizes: string;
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

  return (
    <span className={styles.productCapture} data-home-capture={product}>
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
    </span>
  );
}
