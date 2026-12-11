import { AppWindow, ArrowUpRight } from "lucide-react";
import { CopyableCommand } from "@/components/docs/copyable-command";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { uiComponentCount } from "@/lib/docs/ui-component-groups";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { MarketingFaq } from "./faq";
import { HomeArchitecture } from "./home-architecture";
import { HomeButtonExample } from "./home-button-example";
import { HomeProductCapture } from "./home-product-capture";
import { HomeStarterEditions } from "./home-starter-editions";
import styles from "./home-catalog-guide.module.css";

const resources = [
  {
    title: "UI Components",
    product: "ui",
    count: uiComponentCount,
    inventory: "{count} public components",
    description: "Find a button, input or dialog for your interface.",
    href: "/ui/components",
  },
  {
    title: "Blocks",
    product: "blocks",
    count: BLOCKS_CATALOG.length,
    inventory: "{count} public blocks",
    description: "Add a complete section, from onboarding to account settings.",
    href: "/blocks",
  },
  {
    title: "Theme Builder",
    product: "theme-builder",
    description: "Preview your brand colours and export the CSS tokens.",
    href: "/tools/theme-builder",
  },
] as const;

const questions = [
  {
    question: "Which starter can I try for free?",
    answer:
      "Starter Free includes a runnable front end with sample accounts, projects and billing screens. Try the demo or open the source to see how the screens fit together.",
    links: [{ href: "/starters/free", label: "Explore Starter Free" }],
  },
  {
    question: "Can I use Projects in an existing React app?",
    answer:
      "Projects groups the list, board, project details and editor in one workspace. Try the interactive preview and read the integration guide to see how your app supplies data and handles changes.",
    links: [{ href: "/docs/guides/projects", label: "Integration guide" }],
  },
  {
    question: "Which licence includes the native mobile app?",
    answer:
      "Starter Pro Mobile includes the iOS and Android source and its backend. Fullstack adds the Web app so that both platforms can share accounts and project data.",
    links: [
      { href: "/starters/mobile", label: "Explore Starter Pro Mobile" },
      { href: "/pricing#source-licences", label: "Compare source licences" },
    ],
  },
] as const;

export function HomeCatalogGuide() {
  const t = useCopy();
  return (
    <div className={styles.guide}>
      <HomeArchitecture product="projects" />
      <section
        id="component-lab"
        tabIndex={-1}
        data-mono-band
        className={styles.workshop}
        aria-labelledby="home-component-lab"
      >
        <div className={styles.workshopIntro}>
          <h2 id="home-component-lab">{t("From preview to React code")}</h2>
          <p>
            {t(
              "Try three variants of the PyColors Button. The preview and the TSX file update together, so you can copy the version you want.",
            )}
          </p>
          <h3>{t("Use it in your React app")}</h3>
          <p>
            {t(
              "Install the component library and its tokens, then follow the guide to connect your Tailwind CSS v4 stylesheet.",
            )}
          </p>
          <CopyableCommand
            command="pnpm add @pycolors/ui @pycolors/tokens"
            className={styles.installCommand}
          />
          <Link className={styles.installGuide} href="/docs/ui/installation">
            {t("Installation guide")}{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <HomeButtonExample />
      </section>
      <section
        className={styles.resources}
        aria-labelledby="home-catalog-tools"
      >
        <h2 id="home-catalog-tools">{t("Already building your app?")}</h2>
        <div className={styles.flow}>
          <div className={styles.appNode}>
            <AppWindow size={20} aria-hidden="true" />
            {t("Your React app")}
          </div>
          <div className={styles.decision}>
            <span>{t("What do you need?")}</span>
          </div>
          <ul className={styles.branches}>
            {resources.map((resource) => (
              <li
                key={resource.href}
                data-mono-accent={
                  resource.product === "theme-builder"
                    ? "tool"
                    : resource.product
                }
              >
                <Link
                  href={resource.href}
                  prefetch={false}
                  className={styles.destination}
                >
                  <span className={styles.sample} aria-hidden="true">
                    <HomeProductCapture
                      thumbnail
                      product={resource.product}
                      sizes="(min-width: 896px) 132px, (min-width: 480px) 104px, 52px"
                    />
                  </span>
                  <span className={styles.caption}>
                    <span className={styles.resourceTitle}>
                      <strong>{t(resource.title)}</strong>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                    <span>{t(resource.description)}</span>
                    {"count" in resource && (
                      <small>
                        {t(resource.inventory, { count: resource.count })}
                      </small>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <HomeStarterEditions />
      <HomeArchitecture product="fullstack" />
      <section
        id="home-catalog-faq"
        data-mono-band
        className={styles.faq}
        aria-labelledby="home-catalog-questions"
      >
        <MarketingFaq
          title="Frequently asked questions"
          titleId="home-catalog-questions"
          eyebrow=""
          items={questions}
        />
      </section>
    </div>
  );
}
