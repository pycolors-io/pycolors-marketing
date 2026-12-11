import Image from "next/image";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "@/lib/products/product-preview-media";
import type { PublicProductSlug } from "@/lib/products/public-catalog";
import { ProductDeviceFrame } from "./product-device-frame";
import styles from "./product-offer-capture.module.css";

/** Source-offer cards show the actual platform(s) included in the package. */
export function ProductOfferCapture({
  product,
  sizes,
  hero = false,
  browserAddress,
}: Readonly<{
  product: PublicProductSlug | "starter-free";
  sizes: string;
  hero?: boolean;
  browserAddress?: string;
}>) {
  const tSite = useCopy();
  const native = product === "starter-pro-mobile";
  const bundle = product === "starter-pro-fullstack";
  const web = native || bundle ? undefined : PRODUCT_PREVIEW_MEDIA[product];

  return (
    <div
      className={styles.capture}
      data-offer-capture={product}
      data-hero-capture={hero || undefined}
    >
      {(web || bundle) && (
        <ProductDeviceFrame
          device="browser"
          appearance={browserAddress ? "safari" : undefined}
          label={browserAddress}
        >
          {web ? (
            <Image
              src={web.light}
              alt={tSite(web.alt)}
              fill
              sizes={sizes}
              priority={hero}
            />
          ) : (
            <Image
              src={WEB_PROJECT_CAPTURE}
              alt={tSite("Web project workspace")}
              width={2880}
              height={2000}
              sizes={sizes}
              priority={hero}
            />
          )}
        </ProductDeviceFrame>
      )}
      {(native || bundle) && (
        <ProductDeviceFrame device="phone" hasSystemBar>
          <Image
            src={MOBILE_WELCOME_CAPTURE}
            alt={tSite(
              "Starter Pro Mobile welcome screen on the iOS simulator",
            )}
            width={750}
            height={1631}
            sizes={
              hero
                ? "(max-width: 640px) 180px, 250px"
                : "(max-width: 640px) 140px, 180px"
            }
            priority={hero && native}
          />
        </ProductDeviceFrame>
      )}
    </div>
  );
}
