"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  LayoutDashboard,
  ListChecks,
  PanelsTopLeft,
} from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { useCopy } from "@/lib/i18n/use-copy";
import { proDemoUrl } from "@/lib/pro-demo-url";
import { PRODUCT_PREVIEW_MEDIA } from "@/lib/products/product-preview-media";
import { useEffectiveTheme } from "@/lib/use-effective-theme";
import styles from "./footer-product-preview.module.css";

const examples = {
  dashboard: {
    label: "Dashboard",
    title: "Starter Pro Web",
    accent: "web",
    icon: LayoutDashboard,
  },
  onboarding: {
    label: "Onboarding",
    title: "PyColors Blocks",
    accent: "blocks",
    icon: ListChecks,
  },
  template: {
    label: "Template",
    title: "NA-AI Landing",
    accent: "template",
    icon: PanelsTopLeft,
  },
} as const;

const choices = ["dashboard", "onboarding", "template"] as const;
type Example = (typeof choices)[number];

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function FooterProductPreview() {
  const t = useCopy();
  const id = useId();
  const [selected, setSelected] = useState<Example>("dashboard");
  const theme = useEffectiveTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const mode = hydrated && theme === "dark" ? "dark" : "light";
  const previews = {
    dashboard: {
      src: `/images/starters/pro/web-dashboard-landscape-${mode}.webp`,
      alt: PRODUCT_PREVIEW_MEDIA["starter-pro"].alt,
      href: proDemoUrl() ?? t.href("/demo#demo-pro"),
    },
    onboarding: {
      src: `/images/blocks/onboarding-checklist-${t.locale}-${mode}.webp`,
      alt: "Onboarding checklist",
      href: t.href("/blocks/account/onboarding-checklist/preview"),
    },
    template: {
      src: PRODUCT_PREVIEW_MEDIA["na-ai-landing"][mode],
      alt: PRODUCT_PREVIEW_MEDIA["na-ai-landing"].alt,
      href: "https://na-ai.pycolors.io",
    },
  };
  const example = examples[selected];
  const preview = previews[selected];

  return (
    <figure
      className={styles.preview}
      data-footer-preview={selected}
      data-mono-accent={example.accent}
    >
      <fieldset className={styles.selector} disabled={!hydrated}>
        <legend className="sr-only">{t("Choose a preview")}</legend>
        {choices.map((key) => {
          const choice = examples[key];
          return (
            <label
              key={key}
              className={styles.choice}
              data-mono-accent={choice.accent}
            >
              <input
                type="radio"
                name={id}
                value={key}
                className="sr-only"
                checked={selected === key}
                onChange={() => setSelected(key)}
                aria-controls={`${id}-capture`}
              />
              <span>
                <choice.icon size={14} aria-hidden="true" />
                {t(choice.label)}
              </span>
            </label>
          );
        })}
      </fieldset>
      <div id={`${id}-capture`} className={styles.stage}>
        <div className={styles.capture}>
          <Image
            src={preview.src}
            fill
            loading="lazy"
            sizes="(min-width: 1440px) 650px, (min-width: 928px) 46vw, 90vw"
            alt={t(preview.alt)}
          />
        </div>
      </div>
      <figcaption className={styles.caption}>
        <strong aria-live="polite">{t(example.title)}</strong>
        <a href={preview.href}>
          {t("Explore the demo")}
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
