import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { BlockCode } from "@/components/saas-pages/block-code";
import { PageLink } from "@/components/saas-pages/page-link";
import { PagePreview } from "@/components/saas-pages/page-preview";
import { ProjectsLink } from "@/components/ui-pro/projects-events";
import { createBlockIntegrationPrompt } from "@/lib/blocks/integration-prompt";
import { readBlockSource } from "@/lib/blocks/source.server";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { proDemoUrl } from "@/lib/pro-demo-url";
import { projectsPackHref } from "@/lib/products/projects-catalog";
import { saasPages, type SaasPage } from "@/lib/saas-pages";
import { pageMetadata, PagesFrame, publicBlock } from "../page-header";
import styles from "../pages.module.css";

type Props = { params: Promise<{ locale: string; slug: string }> };
export function generateStaticParams() {
  return saasPages.map(({ slug }) => ({ slug }));
}
function findPage(slug: string) {
  return saasPages.find((page) => page.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  return pageMetadata(locale, findPage(slug));
}

function BlockList({ page }: { page: SaasPage }) {
  const t = useCopy();
  return (
    <section className={styles.section}>
      <h2>{t("Built with PyColors Blocks")}</h2>
      <ul>
        {page.blocks.map((id) => {
          const entry = publicBlock(id);
          const titleId = `block-${id.replace("/", "-")}`;
          return (
            <li key={id} className={styles.row} data-catalog-id={id}>
              <div className="min-w-0 grow basis-96">
                <h3 id={titleId} className="font-medium">
                  {t(entry.title)}
                </h3>
                <p>{t(entry.description)}</p>
              </div>
              <Link
                aria-describedby={titleId}
                href={entry.guideHref}
                data-catalog-action="entry"
              >
                {t("Documentation")}
              </Link>
              <Link
                aria-describedby={titleId}
                href={entry.demoHref}
                data-catalog-action="demo"
              >
                {t("Preview")}
              </Link>
              <BlockCode
                blockId={id}
                titleId={titleId}
                source={readBlockSource(entry.block)}
                prompt={createBlockIntegrationPrompt(id, t.locale)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Integration({ page }: { page: SaasPage }) {
  const t = useCopy();
  const demo = page.product === "projects" ? null : proDemoUrl(page.product);
  const label = (
    <>
      {t(page.action)}
      <ArrowRight size={16} aria-hidden="true" />
    </>
  );
  return (
    <div className={styles.integration}>
      <section className={styles.section}>
        <h2>{t("Connect your app")}</h2>
        <p>
          {t(
            "Start with React, TypeScript, Tailwind CSS and @pycolors/ui. Copy each Block or extract its ZIP, then render the panels inside Responsive Sidebar.",
          )}
        </p>
        <p>{t(page.responsibilities)}</p>
        <Link href={page.guide} data-catalog-action="guide">
          {t("Integration guide")} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
      <section className={styles.section}>
        <h2>
          {page.product === "projects" ? "PyColors UI Pro" : "Starter Pro Web"}
        </h2>
        <p>{t(page.context)}</p>
        {page.product === "projects" ? (
          <>
            <ProjectsLink href={`${projectsPackHref}#preview`} action="demo">
              {label}
            </ProjectsLink>
            <Link
              href={`${projectsPackHref}#projects-licence`}
              data-catalog-action="product"
              data-catalog-product="projects"
            >
              {t("Projects source licence")}
            </Link>
          </>
        ) : demo ? (
          <PageLink href={demo} rel="noreferrer">
            {label}
          </PageLink>
        ) : (
          <Link
            href="/starters/pro"
            data-catalog-action="product"
            data-catalog-product="starter-pro"
          >
            {t("Explore Starter Pro")}
          </Link>
        )}
      </section>
    </div>
  );
}

export default async function Page({ params }: Props) {
  const page = findPage((await params).slug);
  return (
    <PagesFrame page={page}>
      <PagePreview key={page.id} page={page} />
      <BlockList page={page} />
      <Integration page={page} />
    </PagesFrame>
  );
}
