import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { Container } from "@/components/container";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { getHomeProductMosaic } from "@/lib/products/home-product-mosaic";
import { getProductPreviewAddress } from "@/lib/products/product-preview-media";
import { ProductDeviceFrame } from "./product-device-frame";
import styles from "./home-product-mosaic.module.css";

export function HomeProductMosaic() {
  const t = useCopy();
  const products = getHomeProductMosaic(t.locale);

  return (
    <div className={styles.mosaic} id="home-product-mosaic">
      <Container className={styles.bar}>
        <span id="home-product-previews">{t("Product previews")}</span>
        <label className={styles.control}>
          <input type="checkbox" aria-label={t("Pause gallery animation")} />
          <span className={styles.pause}>
            <Pause aria-hidden="true" /> {t("Pause")}
          </span>
          <span className={styles.play}>
            <Play aria-hidden="true" /> {t("Resume")}
          </span>
        </label>
      </Container>
      <nav className={styles.viewport} aria-labelledby="home-product-previews">
        {products.map(({ id, label, href, images }) => {
          const still = images.length === 1;
          const captures = images.map(({ src, width, height }) => (
            <ProductDeviceFrame
              key={src}
              device="browser"
              appearance="safari"
              label={getProductPreviewAddress(href, t.locale)}
              className={styles.frame}
            >
              <Image
                src={src}
                alt=""
                width={width}
                height={height}
                sizes="(min-width: 64rem) 21vw, (min-width: 40rem) 34vw, 65vw"
              />
            </ProductDeviceFrame>
          ));

          return (
            <Link
              key={id}
              href={href}
              prefetch={false}
              className={styles.column}
              data-still={still || undefined}
            >
              <div className={styles.film} aria-hidden="true">
                <div className={styles.track}>
                  <div className={styles.group}>{captures}</div>
                  {!still && <div className={styles.group}>{captures}</div>}
                </div>
              </div>
              <span className={styles.caption}>
                {t(label)} <ArrowUpRight aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
