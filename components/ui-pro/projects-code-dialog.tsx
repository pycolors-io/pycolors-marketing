"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Check, Code2, Layers3, X } from "lucide-react";
import { cn } from "@pycolors/ui";
import { SiteButton } from "@/components/site-button";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { projectsPackHref } from "@/lib/products/projects-catalog";
import { ProjectsComponentSource } from "./projects-buyer";
import { ProjectsCheckout } from "./projects-checkout";
import { ProjectsPrice } from "./projects-price";
import styles from "./projects-code-dialog.module.css";

export function ProjectsCodeDialog({
  open,
  onOpenChange,
  token,
  sourcePath,
  catalogId,
  dismissLabel,
  triggerVariant = "default",
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  catalogId?: string;
  dismissLabel?: string;
  triggerVariant?: "default" | "outline";
} & (
  { token: string; sourcePath: string } | { token?: never; sourcePath?: never }
)) {
  const t = useCopy();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <SiteButton
          type="button"
          size="sm"
          variant={triggerVariant}
          className={cn(
            "min-h-8 whitespace-nowrap rounded-md",
            triggerVariant === "default" && [
              styles.trigger,
              "bg-foreground text-background hover:bg-foreground/85",
            ],
          )}
        >
          <Code2 aria-hidden="true" />
          {t("Get the code")}
        </SiteButton>
      </Dialog.Trigger>
      <Dialog.Portal
        container={
          typeof document === "undefined"
            ? undefined
            : document.fullscreenElement
        }
      >
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={styles.dialog}
          data-catalog-pack="projects"
          data-catalog-id={catalogId}
        >
          <Dialog.Close asChild>
            <SiteButton
              type="button"
              variant="ghost"
              size="icon-sm"
              className={styles.close}
              aria-label={t("Close")}
            >
              <X aria-hidden="true" />
            </SiteButton>
          </Dialog.Close>
          {token ? (
            <div className={styles.source}>
              <Dialog.Title className={styles.title}>
                {t("Projects source licence")}
              </Dialog.Title>
              <Dialog.Description className={styles.path}>
                {sourcePath}
              </Dialog.Description>
              <ProjectsComponentSource
                key={token + sourcePath}
                token={token}
                path={sourcePath}
              />
            </div>
          ) : (
            <div className={styles.offer}>
              <div className={styles.cover}>
                <span className={styles.mark}>
                  <Layers3 aria-hidden="true" />
                  PyColors UI Pro
                </span>
                <p className={styles.pack} aria-hidden="true">
                  Projects
                </p>
              </div>
              <div className={styles.details}>
                <Dialog.Title className={styles.title}>
                  {t("Get the Projects source")}
                </Dialog.Title>
                <Dialog.Description className={styles.description}>
                  {t(
                    "Get the source ZIP, React example and integration guide.",
                  )}
                </Dialog.Description>
                <div className={styles.purchase}>
                  <ProjectsPrice />
                  <ProjectsCheckout />
                </div>
                <ul className={styles.features}>
                  <li>
                    <Check aria-hidden="true" />
                    {t("One developer, multiple projects")}
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    {t("Keep access to covered versions")}
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    {t("12 months of eligible updates")}
                  </li>
                </ul>
                <div className={styles.actions}>
                  <Link
                    className={styles.offerLink}
                    href={projectsPackHref}
                    data-catalog-action="product"
                    data-catalog-product="projects"
                  >
                    {t("Explore the Projects pack")}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                  <Link className={styles.offerLink} href="/orders/recover">
                    {t("I already purchased")}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </div>
                <div className={styles.dismiss}>
                  <Dialog.Close asChild>
                    <SiteButton type="button" variant="ghost" size="sm">
                      {dismissLabel ?? t("Back to preview")}
                    </SiteButton>
                  </Dialog.Close>
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
