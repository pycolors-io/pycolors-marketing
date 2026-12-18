import { catalogEntries } from "@/lib/blocks/discovery";
import { Container } from "@/components/container";
import frame from "@/components/marketing/framed-page.module.css";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { Breadcrumb } from "@/components/seo/breadcrumb";
import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import { gallery, pageHref, type SaasPage } from "@/lib/saas-pages";
import type { ReactNode } from "react";
import styles from "./pages.module.css";

export function publicBlock(id: SaasPage["blocks"][number]) {
  const entry = catalogEntries.find((item) => item.id === id);
  if (entry?.access !== "free") throw new Error(`Missing public Block: ${id}`);
  return entry;
}

export function pageMetadata(locale: string, page?: SaasPage) {
  const { seoTitle, description } = page ?? gallery;
  return localizePageMetadata(
    {
      title: seoTitle,
      description,
      openGraph: {
        siteName: "PyColors",
        type: "website",
        images: ["/seo/og-main.png"],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/seo/twitter-main.png"],
      },
    },
    page ? pageHref(page) : gallery.href,
    locale,
  );
}

export function PagesFrame({
  page,
  children,
}: {
  page?: SaasPage;
  children: ReactNode;
}) {
  const t = useCopy();
  const items = [
    { label: "Home", href: t.href("/") },
    { label: "PyColors UI", href: t.href("/ui") },
    { label: gallery.title, href: t.href(gallery.href) },
  ];
  if (page) items.push({ label: page.title, href: t.href(pageHref(page)) });
  const { title, description } = page ?? gallery;
  return (
    <main
      id="content"
      tabIndex={-1}
      className={`${frame.page} ${frame.medium} ${styles.page} focus:outline-none`}
    >
      <Container>
        <div className={frame.frame}>
          <UiSectionNav
            active="pages"
            breadcrumb={<Breadcrumb items={items} />}
          />
          <header className={styles.intro}>
            <h1>{t(title)}</h1>
            <p>{t(description)}</p>
          </header>
          {children}
        </div>
      </Container>
    </main>
  );
}
