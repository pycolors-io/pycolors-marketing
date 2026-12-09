"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Braces,
  Code2,
  LockKeyhole,
  FileCode2,
  PanelsTopLeft,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import { useProductCheckout } from "@/components/pricing/use-product-checkout";
import { useCheckoutAvailability } from "@/components/pricing/use-checkout-availability";
import { useCopy } from "@/lib/i18n/use-copy";
import { getSiteStyle } from "@/lib/use-site-style";
import { Link } from "@/lib/i18n/navigation";
import {
  isLoopbackHostname,
  projectsDemoUrl,
  PROJECTS_NAME,
  PROJECTS_SLUG,
} from "@/lib/products/projects-preview";
import { ProjectsBuyer } from "./projects-buyer";
import { useProjectsClaim } from "./projects-access";
import { ProjectsDemoStage } from "./projects-demo-stage";
import { ProjectsCodeDialog } from "./projects-code-dialog";
import { ProjectsLink, trackProjects } from "./projects-events";
import styles from "./projects-experience.module.css";

function ProjectsOffer({ version }: { version?: string }) {
  const t = useCopy();
  const availability = useCheckoutAvailability(PROJECTS_SLUG);
  const checkout = useProductCheckout({
    productSlug: PROJECTS_SLUG,
    productName: PROJECTS_NAME,
    locale: t.locale,
  });
  const available = availability.status === "available";
  return (
    <section className={styles.offer} aria-label={t("Projects source licence")}>
      <div className={styles.pack}>
        <FileCode2 aria-hidden="true" className={styles.packIcon} />
        <h3 className={styles.product}>{PROJECTS_NAME}</h3>
        {version && (
          <p className={styles.label}>
            {t("Preview version {value0}", { value0: version })}
          </p>
        )}
        <ul className={styles.packList}>
          <li>{t("Projects workspace source and TypeScript contracts")}</li>
          <li>{t("Kanban, activity and overview compositions")}</li>
          <li>{t("Standalone demo with sample data")}</li>
          <li>
            {t("React example, setup guide, licence and dependency lockfile")}
          </li>
        </ul>
        <p className={styles.requirements}>
          <Braces aria-hidden="true" />
          {t(
            "The pack uses React 19, PyColors UI and tokens, Tailwind CSS 4 and Lucide. Your application supplies project data, permissions and save actions.",
          )}
        </p>
      </div>
      <div className={styles.terms}>
        <div>
          <p className={styles.label}>{t("Projects source licence")}</p>
          <p className={styles.price}>{t("€99 excluding tax")}</p>
        </div>
        <p className={styles.condition}>
          {t(
            "One payment for one developer. Use and modify obtained versions in multiple projects, including commercial and client work.",
          )}
        </p>
        <p className={styles.condition}>
          {t(
            "New Projects versions are included for 12 months. You keep access to eligible versions after that period.",
          )}
        </p>
        {available ? (
          <Button disabled={checkout.isLoading} onClick={checkout.handleBuy}>
            {checkout.isLoading
              ? t("Opening checkout…")
              : isLoopbackHostname(window.location.hostname)
                ? t("Buy in Sandbox")
                : t("Buy now")}
          </Button>
        ) : (
          <p className={styles.availability}>
            {t("Private preview. Public checkout is closed.")}
          </p>
        )}
        {checkout.hasError && (
          <p role="alert">
            {t("Checkout could not be opened. Please try again.")}
          </p>
        )}
        <div className={styles.actions}>
          <Link className={styles.action} href="/orders/recover">
            {t("I already purchased")}
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <ProjectsLink
            action="contact"
            className={styles.action}
            href="/contact"
          >
            {t("Discuss my project")}
            <ArrowUpRight aria-hidden="true" />
          </ProjectsLink>
        </div>
      </div>
    </section>
  );
}

export function ProjectsExperience({
  demoOrigin,
  version,
  component,
  view,
  sourcePath,
  fallback,
  inline = false,
  priority = false,
  frameTitle,
  catalogId,
  "data-graphite-panel": graphitePanel,
}: {
  "data-graphite-panel"?: boolean;
  demoOrigin: string | null;
  version?: string;
  component?: string;
  view?: string;
  sourcePath?: string;
  fallback?: ReactNode;
  inline?: boolean;
  priority?: boolean;
  frameTitle?: string;
  catalogId?: string;
}) {
  const t = useCopy();
  const [tab, setTab] = useState("preview");
  const token = useProjectsClaim();
  const SourceIcon = token ? Code2 : LockKeyhole;
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  const [detailStarted, setDetailStarted] = useState(false);
  const previewStarted = inline || !sourcePath || detailStarted;
  const section = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (inline) return;
    function syncTabWithHash() {
      if (window.location.hash !== "#code") {
        // A deep-linked code dialog must keep focus until its preview is opened.
        if (sourcePath) setDetailStarted(true);
        if (sourcePath || window.location.hash === "#preview")
          setTab("preview");
        return;
      }
      setTab("code");
      section.current?.scrollIntoView?.();
    }
    syncTabWithHash();
    window.addEventListener("hashchange", syncTabWithHash);
    return () => window.removeEventListener("hashchange", syncTabWithHash);
  }, [inline, sourcePath]);
  useEffect(() => {
    if (!previewStarted) return;
    // Sample the preference on mount. Later changes use the live frame bridge.
    setDemoUrl(
      projectsDemoUrl(demoOrigin, t.locale, component, view, getSiteStyle()) ??
        "",
    );
  }, [previewStarted, demoOrigin, t.locale, component, view]);
  function showPanel(value: string) {
    if (value === "code") trackProjects("code", catalogId);
    if (value === "preview" && sourcePath && !inline) setDetailStarted(true);
    setTab(value);
    if (!inline)
      window.history.replaceState(window.history.state, "", `#${value}`);
  }
  if (sourcePath) {
    return (
      <div
        id={inline ? undefined : "code"}
        ref={section}
        data-graphite-panel={graphitePanel}
        className={styles.studio}
      >
        <ProjectsDemoStage
          url={demoUrl ?? ""}
          priority={priority}
          pending={demoUrl === null && Boolean(demoOrigin)}
          preview
          inertPreview={tab === "code"}
          frameTitle={frameTitle}
          fallback={fallback}
          tabs={
            <span className={styles.previewLabel}>
              <PanelsTopLeft aria-hidden="true" />
              {t("Preview")}
            </span>
          }
          action={
            <ProjectsCodeDialog
              open={tab === "code"}
              onOpenChange={(open) => showPanel(open ? "code" : "preview")}
              token={token}
              sourcePath={sourcePath}
              catalogId={catalogId}
            />
          }
        />
      </div>
    );
  }
  return (
    <div
      id={inline ? undefined : "code"}
      ref={section}
      data-graphite-panel={graphitePanel}
      className={styles.studio}
    >
      <Tabs value={tab} onValueChange={showPanel}>
        <ProjectsDemoStage
          url={demoUrl ?? ""}
          priority={priority}
          pending={demoUrl === null && Boolean(demoOrigin)}
          preview={tab === "preview"}
          frameTitle={frameTitle}
          fallback={fallback}
          tabs={
            <TabsList
              aria-label={t("Explore Projects")}
              className={styles.tabs}
            >
              <TabsTrigger value="preview" className={styles.tab}>
                <PanelsTopLeft aria-hidden="true" />
                {t("Preview")}
              </TabsTrigger>
              <TabsTrigger value="code" className={styles.tab}>
                <SourceIcon aria-hidden="true" />
                {token ? t("Code") : t("Get the code")}
              </TabsTrigger>
            </TabsList>
          }
        >
          <TabsContent value="code" className={styles.panel}>
            {token ? (
              <div className={styles.buyer}>
                <ProjectsBuyer key={token} token={token} />
              </div>
            ) : (
              <ProjectsOffer version={version} />
            )}
          </TabsContent>
        </ProjectsDemoStage>
      </Tabs>
    </div>
  );
}
