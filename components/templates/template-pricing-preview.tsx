import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./template-pricing-preview.module.css";

/** The second screen opens the corresponding section of the running template. */
export function TemplatePricingPreview({ demoUrl }: { demoUrl: string }) {
  const t = useCopy();
  return (
    <a
      className={styles.screen}
      href={`${demoUrl}#pricing`}
      data-mono-accent="template"
      data-mono-product-link
    >
      <Image
        src="/templates/na-ai/pricing-preview.webp"
        alt=""
        width={1440}
        height={960}
        sizes="auto, (min-width: 64rem) 32vw, (min-width: 40rem) 45vw, 6rem"
      />
      <span>
        {t("NA-AI Landing pricing plans")}
        <ArrowUpRight aria-hidden="true" size={14} />
      </span>
    </a>
  );
}
