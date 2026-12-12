import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { PageLink } from "@/components/saas-pages/page-link";
import { useCopy } from "@/lib/i18n/use-copy";
import { pageHref, saasPages } from "@/lib/saas-pages";
import { pageMetadata, PagesFrame, publicBlock } from "./page-header";
import styles from "./pages.module.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return pageMetadata((await params).locale);
}

export default function Gallery() {
  const t = useCopy();
  return (
    <PagesFrame>
      <ul className={styles.grid}>
        {saasPages.map((page) => (
          <li key={page.id}>
            <PageLink
              href={pageHref(page)}
              className={styles.card}
              entry={{
                slug: page.slug,
                category: publicBlock(page.blocks[0]).category,
              }}
            >
              <div className={styles.capture}>
                {(["light", "dark"] as const).map((mode) => (
                  <Image
                    key={mode}
                    alt=""
                    fill
                    sizes="(min-width: 64rem) 32vw, (min-width: 40rem) 48vw, 95vw"
                    className={
                      mode === "light" ? "dark:hidden" : "hidden dark:block"
                    }
                    src={`/images/pages/${page.slug}-${t.locale}-${mode}.webp`}
                  />
                ))}
              </div>
              <div className={styles.details}>
                <span className="text-xs font-medium text-muted-foreground">
                  {t("Free")} ·{" "}
                  {t("{value0} Blocks", { value0: page.blocks.length })}
                </span>
                <h2>{t(page.title)}</h2>
                <p>{t(page.description)}</p>
                <span className={styles.open}>
                  {t("Open page")}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </PageLink>
          </li>
        ))}
      </ul>
    </PagesFrame>
  );
}
