import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  getProductPreviewAddress,
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "@/lib/products/product-preview-media";
import {
  projectsPackHref,
  projectsScreenshot,
} from "@/lib/products/projects-catalog";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { CatalogPreviewPicker } from "./catalog-preview-picker";
import { ProductDeviceFrame } from "./product-device-frame";
import styles from "./home-product-catalog.module.css";

type Capture = {
  label: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  phone?: boolean;
};

const families = [
  { id: "starters", label: "Starters" },
  { id: "templates", label: "Templates" },
  { id: "ui-pro", label: "UI Pro" },
] as const;

type CatalogProduct = {
  id: string;
  family: (typeof families)[number]["id"];
  accent: "web" | "mobile" | "template" | "projects" | "fullstack" | "free";
  title: string;
  scope: string;
  description: string;
  detail: { label: string; value: string };
  diagram?: { href: string; label: string };
  href: string;
  preview: { href: string; label: string };
  captures: [Capture] | [Capture, Capture];
};

function catalogProducts(locale: string): CatalogProduct[] {
  const mobileCapture: Capture = {
    src: MOBILE_WELCOME_CAPTURE,
    label: "Mobile",
    width: 750,
    height: 1631,
    phone: true,
    alt: "Starter Pro Mobile welcome screen on the iOS simulator",
  };
  return [
    {
      id: "starter-pro",
      family: "starters",
      accent: "web",
      title: "Starter Pro Web",
      scope: "Source licence",
      description:
        "Start with team workspaces, authentication and Stripe billing in Next.js.",
      detail: {
        label: "Authentication",
        value: "Sign in with email, Google or GitHub through Better Auth.",
      },
      href: PRODUCT_DISPLAY["starter-pro"].href,
      preview: { href: "/demo#demo-pro", label: "Preview" },
      captures: [
        {
          src: PRODUCT_PREVIEW_MEDIA["starter-pro"].dark,
          label: "Dashboard",
          width: 2880,
          height: 2000,
          alt: PRODUCT_PREVIEW_MEDIA["starter-pro"].alt,
        },
        {
          src: "/images/starters/pro/billing-emerald-2x.png",
          label: "Billing",
          width: 2880,
          height: 2000,
          alt: "Billing overview",
        },
      ],
    },
    {
      id: "na-ai-landing",
      family: "templates",
      accent: "template",
      title: "NA-AI Landing",
      scope: "Landing page template",
      description:
        "Present your product with editable feature, pricing and FAQ sections.",
      detail: {
        label: "Customization",
        value:
          "Set your brand name and social preview images in config/site.ts.",
      },
      href: PRODUCT_DISPLAY["na-ai-landing"].href,
      preview: { href: "https://na-ai.pycolors.io", label: "Live demo" },
      captures: [
        {
          src: PRODUCT_PREVIEW_MEDIA["na-ai-landing"].dark,
          label: "Home",
          width: 1440,
          height: 960,
          alt: PRODUCT_PREVIEW_MEDIA["na-ai-landing"].alt,
        },
        {
          src: "/templates/na-ai/pricing-preview.webp",
          label: "Pricing",
          width: 1440,
          height: 960,
          alt: "NA-AI Landing pricing plans",
        },
      ],
    },
    {
      id: "ui-pro-projects",
      family: "ui-pro",
      accent: "projects",
      title: "PyColors UI Pro · Projects",
      scope: "Private preview",
      description:
        "Projects gives React teams a directory, Kanban board, activity feed and overview that share one workflow.",
      detail: {
        label: "Integration",
        value: "ProjectWorkspace supports local and server pagination.",
      },
      href: projectsPackHref,
      diagram: {
        href: "#home-projects-map",
        label: "View the Projects diagram",
      },
      preview: { href: "/ui-pro#preview", label: "Preview" },
      captures: [
        {
          src: projectsScreenshot("project-board-card", locale),
          label: "Kanban",
          width: 948,
          height: 622,
          alt: "Projects Kanban board with status columns and controls for moving cards.",
        },
        {
          src: projectsScreenshot("project-overview-card", locale),
          label: "Overview",
          width: 1440,
          height: 1060,
          alt: "Portfolio showing eight projects and task counts for the five projects reporting progress.",
        },
      ],
    },
    {
      id: "starter-pro-mobile",
      family: "starters",
      accent: "mobile",
      title: "Starter Pro Mobile",
      scope: "Native application",
      description:
        "React Native and Expo for your app. A compatible backend for authentication, data and email.",
      detail: {
        label: "Navigation",
        value:
          "Build iOS and Android screens with native navigation and secure session storage.",
      },
      href: PRODUCT_DISPLAY["starter-pro-mobile"].href,
      preview: { href: "/demo#demo-mobile", label: "View the mobile preview" },
      captures: [mobileCapture],
    },
    {
      id: "starter-pro-fullstack",
      family: "starters",
      accent: "fullstack",
      title: "Starter Pro Fullstack",
      scope: "Web + Mobile + shared API",
      description: "Web and Mobile, built around the same accounts and data.",
      detail: {
        label: "Backend",
        value: "A typed oRPC contract for both clients.",
      },
      href: PRODUCT_DISPLAY["starter-pro-fullstack"].href,
      diagram: {
        href: "#home-fullstack-map",
        label: "View the Fullstack diagram",
      },
      preview: { href: "/demo#demo-mobile", label: "View the mobile preview" },
      captures: [
        {
          src: WEB_PROJECT_CAPTURE,
          label: "Web",
          width: 2880,
          height: 2000,
          alt: "Web project workspace",
        },
        mobileCapture,
      ],
    },
    {
      id: "starter-free",
      family: "starters",
      accent: "free",
      title: "Starter Free",
      scope: "Free · Open source",
      description: "Run the SaaS frontend with mocked auth, payments and data.",
      detail: {
        label: "Local development",
        value:
          "Project edits persist in this browser when local storage is available.",
      },
      href: "/starters/free",
      preview: { href: "https://starter-demo.pycolors.io", label: "Live demo" },
      captures: [
        {
          src: PRODUCT_PREVIEW_MEDIA["starter-free"].light,
          label: "Dashboard",
          width: 1600,
          height: 1000,
          alt: PRODUCT_PREVIEW_MEDIA["starter-free"].alt,
        },
        {
          src: "/images/starters/free/product-preview/projects-dark.png",
          label: "Projects",
          width: 1600,
          height: 1000,
          alt: "Starter Free projects",
        },
      ],
    },
  ];
}

export function HomeProductCatalog() {
  const t = useCopy();
  const products = catalogProducts(t.locale);
  const filters = [
    { id: "all", label: "All products", count: products.length },
    ...families.map((family) => ({
      ...family,
      count: products.filter((product) => product.family === family.id).length,
    })),
  ];
  return (
    <section
      id="home-product-catalog"
      tabIndex={-1}
      aria-labelledby="home-product-catalog-title"
      className={styles.catalog}
    >
      <header className={styles.heading}>
        <h2 id="home-product-catalog-title">{t("Product catalogue")}</h2>
        <p>
          {t(
            "Compare screens from the SaaS starters, landing page template and Projects pack.",
          )}
        </p>
      </header>
      <fieldset className={styles.filters}>
        <legend className="sr-only">{t("Filter products by family")}</legend>
        {filters.map(({ id, label, count }) => (
          <label key={id}>
            <input
              type="radio"
              className="sr-only"
              name="home-product-family"
              value={id}
              defaultChecked={id === "all"}
              aria-controls="home-product-list"
            />
            <span>
              {t(label)} <small aria-hidden="true">{count}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <ul className={styles.rows} id="home-product-list">
        {products.map((product) => {
          const titleId = `catalog-title-${product.id}`;
          const detailsId = `catalog-details-${product.id}`;
          const previewId = `catalog-preview-${product.id}`;
          const screenGroup = `home-screens-${product.id}`;
          const external = product.preview.href.startsWith("https://");
          const previewLabel = (
            <>
              <span id={previewId}>{t(product.preview.label)}</span>
              <ArrowUpRight aria-hidden="true" size={14} />
            </>
          );
          return (
            <li key={product.id} data-product-family={product.family}>
              <article
                aria-labelledby={titleId}
                className={styles.row}
                data-mono-accent={product.accent}
              >
                <header className={styles.intro}>
                  <p className={styles.scope}>{t(product.scope)}</p>
                  <h3 id={titleId}>{t(product.title)}</h3>
                  <p className={styles.description}>{t(product.description)}</p>
                </header>
                <div className={styles.stage}>
                  {product.captures.length > 1 && (
                    <div className={styles.toolbar}>
                      <CatalogPreviewPicker
                        name={screenGroup}
                        label={`${t(product.title)} · ${t("Preview")}`}
                        caption={t("Screens")}
                        choices={product.captures.map(({ label }, index) => ({
                          value: String(index),
                          label: t(label),
                        }))}
                        defaultValue="0"
                      />
                    </div>
                  )}
                  <ProductDeviceFrame
                    device="browser"
                    appearance="safari"
                    label={getProductPreviewAddress(product.href, t.locale)}
                  >
                    {product.captures.map((image, index) => (
                      <div
                        id={`${screenGroup}-${index}`}
                        className={styles.capture}
                        data-phone={image.phone || undefined}
                        key={image.src}
                      >
                        <Image
                          src={image.src}
                          alt={t(image.alt)}
                          width={image.width}
                          height={image.height}
                          sizes={
                            image.phone
                              ? "(min-width: 768px) 210px, 44vw"
                              : "(min-width: 96rem) 52rem, (min-width: 48rem) 55vw, 94vw"
                          }
                        />
                      </div>
                    ))}
                  </ProductDeviceFrame>
                </div>
                <div className={styles.more}>
                  <dl className={styles.productDetail}>
                    <dt>{t(product.detail.label)}</dt>
                    <dd>
                      {t(product.detail.value)}
                      {product.diagram && (
                        <a
                          className={styles.diagramLink}
                          href={product.diagram.href}
                        >
                          <ArrowDownRight aria-hidden="true" size={14} />
                          {t(product.diagram.label)}
                        </a>
                      )}
                    </dd>
                  </dl>
                  <div className={styles.actions}>
                    <Link
                      className={styles.details}
                      href={product.href}
                      prefetch={false}
                      aria-labelledby={`${detailsId} ${titleId}`}
                    >
                      <span id={detailsId}>{t("Product details")}</span>
                      <ChevronRight aria-hidden="true" size={14} />
                    </Link>
                    {external ? (
                      <a
                        href={product.preview.href}
                        data-mono-product-link
                        aria-labelledby={`${previewId} ${titleId}`}
                      >
                        {previewLabel}
                      </a>
                    ) : (
                      <Link
                        href={product.preview.href}
                        data-mono-product-link
                        prefetch={false}
                        aria-labelledby={`${previewId} ${titleId}`}
                      >
                        {previewLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <nav className={styles.resources} aria-label={t("Explore the catalogue")}>
        <a href="#component-lab">{t("React playground")}</a>
        <a href="#home-starter-editions">{t("Starter Pro editions")}</a>
        <Link href="/pricing#source-licences" prefetch={false}>
          {t("Compare source licences")}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </nav>
    </section>
  );
}
