import Image from "next/image";
import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import type { BlockCatalogEntry } from "@/lib/blocks/catalog";
import { ProductStudioCapture } from "./product-studio-capture";
import styles from "./ui-patterns.module.css";

// Each capture comes from the standalone preview of the same documented Block.
export function PatternPreview({ docs }: { docs: BlockCatalogEntry["href"] }) {
  const tSite = useCopy();
  const block = docs.slice(docs.lastIndexOf("/") + 1);

  return (
    <div className={styles.capture}>
      {(["light", "dark"] as const).map((theme) => (
        <Image
          key={theme}
          className={
            theme === "light" ? "block dark:hidden" : "hidden dark:block"
          }
          src={`/images/blocks/${block}-${tSite.locale}-${theme}.webp`}
          unoptimized
          width={960}
          height={582}
          alt=""
        />
      ))}
    </div>
  );
}

export function PatternAnatomy() {
  const tSite = useCopy();

  return (
    <figure className={styles.anatomy} data-graphite-panel>
      <div className={styles.anatomyHeading}>
        <span>
          <LayoutDashboard size={16} aria-hidden="true" />
          {tSite("Product studio")}
        </span>
        <span>{tSite("Starter Pro")}</span>
      </div>
      <div className={styles.anatomyStage}>
        <ProductStudioCapture sizes="(min-width: 91.5rem) 1366px, 94vw" />
      </div>
      <figcaption className={styles.anatomyCaption}>
        <span>{tSite("Dashboard preview · Sample data")}</span>
        <a href="#pattern-workflow" className={styles.textLink}>
          {tSite("See how to assemble it")}{" "}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
