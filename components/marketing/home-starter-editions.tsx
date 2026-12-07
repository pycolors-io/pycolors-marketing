import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import styles from "./home-starter-editions.module.css";

const editions = [
  {
    slug: "starter-pro",
    accent: "web",
    label: "Web",
    scope: "Web and installable PWA",
    detail: "Web billing interfaces and Stripe integration.",
  },
  {
    slug: "starter-pro-mobile",
    accent: "mobile",
    label: "Mobile",
    scope: "Native iOS and Android interface",
    detail: "Compatible backend source included. No Web purchase required.",
  },
  {
    slug: "starter-pro-fullstack",
    accent: "fullstack",
    label: "Fullstack",
    scope: "Web + Mobile + shared API",
    detail: "Same accounts and data",
  },
] as const;

export function HomeStarterEditions() {
  const t = useCopy();
  return (
    <section
      id="home-starter-editions"
      tabIndex={-1}
      data-mono-band
      className={styles.editions}
      aria-labelledby="home-starter-editions-heading"
    >
      <h2 id="home-starter-editions-heading">
        {t("Compare Starter Pro editions")}
      </h2>
      <ul className={styles.rows}>
        {editions.map(({ slug, accent, label, scope, detail }) => (
          <li key={slug} data-edition={slug} data-mono-accent={accent}>
            <h3>
              <Link href={PRODUCT_DISPLAY[slug].href} prefetch={false}>
                {t(label)} <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </h3>
            <div className={styles.scope}>
              <strong>{t(scope)}</strong>
              <p>{t(detail)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
