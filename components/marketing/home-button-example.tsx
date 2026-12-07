"use client";

import { useRef, useState } from "react";
import { Check, Copy, FileCode2, MousePointer2 } from "lucide-react";
import { Button, NativeSelect } from "@pycolors/ui";
import { copyCommand } from "@/components/docs/copyable-command";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./home-button-example.module.css";

const options = [
  { variant: "default", label: "Default" },
  { variant: "outline", label: "Outline" },
  { variant: "secondary", label: "Secondary" },
] as const;

type Variant = (typeof options)[number]["variant"];

function ButtonSource({
  variant,
  href,
  label,
}: {
  variant: Variant;
  href: string;
  label: string;
}) {
  const t = useCopy();
  const code = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<
    "idle" | "copying" | "success" | "failure"
  >("idle");

  async function copyFile() {
    if (!code.current || status === "copying") return;
    setStatus("copying");
    const result = await copyCommand(code.current.textContent ?? "");
    setStatus(result.kind);
    if (result.kind === "failure" && code.current) {
      code.current.focus();
      window.getSelection()?.selectAllChildren(code.current);
    }
  }

  return (
    <>
      <div className={styles.fileBar}>
        <span className={styles.fileName}>
          <FileCode2 aria-hidden="true" size={15} />
          guide-button.tsx
        </span>
        <button
          type="button"
          className={styles.copy}
          onClick={copyFile}
          aria-busy={status === "copying"}
        >
          {status === "success" ? (
            <Check aria-hidden="true" size={14} />
          ) : (
            <Copy aria-hidden="true" size={14} />
          )}
          {status === "success" ? t("Copied") : t("Copy file")}
        </button>
      </div>
      <pre className={styles.source}>
        <code ref={code} tabIndex={-1}>
          <span className={styles.keyword}>import</span>
          {" { Button } "}
          <span className={styles.keyword}>from</span>{" "}
          <span className={styles.literal}>{'"@pycolors/ui"'}</span>
          {";\n\n"}
          <span className={styles.keyword}>export default function</span>
          {" GuideButton() {\n  "}
          <span className={styles.keyword}>return</span>
          {" (\n    <"}
          <span className={styles.tag}>Button</span>
          {" asChild variant="}
          <span className={styles.literal}>{JSON.stringify(variant)}</span>
          {">\n      <"}
          <span className={styles.tag}>a</span>
          {" href="}
          <span className={styles.literal}>{JSON.stringify(href)}</span>
          {">\n        "}
          {label}
          {"\n      </"}
          <span className={styles.tag}>a</span>
          {">\n    </"}
          <span className={styles.tag}>Button</span>
          {">\n  );\n}"}
        </code>
      </pre>
      <p
        className={status === "failure" ? styles.notice : "sr-only"}
        role="status"
      >
        {status === "failure" &&
          t("Copy unavailable. Select the code and copy it manually.")}
        {status === "success" && t("Copied to your clipboard.")}
      </p>
    </>
  );
}

export function HomeButtonExample() {
  const t = useCopy();
  const [selected, setSelected] = useState<(typeof options)[number]>(
    options[0],
  );
  const href = t.href("/docs/ui/button");
  const linkLabel = t("Read the Button guide");

  return (
    <div className={styles.specimen} data-home-button-example>
      <div className={styles.toolbar}>
        <span className={styles.component}>
          <MousePointer2 aria-hidden="true" size={15} />
          <code>Button</code>
        </span>
        <label>
          <span>{t("Button variant")}</span>
          <NativeSelect
            value={selected.variant}
            onChange={(event) => {
              const option = options.find(
                ({ variant }) => variant === event.target.value,
              );
              if (option) setSelected(option);
            }}
          >
            {options.map(({ variant, label }) => (
              <option key={variant} value={variant}>
                {t(label)}
              </option>
            ))}
          </NativeSelect>
        </label>
      </div>
      <div className={`${styles.canvas} pycolors-product-preview`}>
        <span className={styles.canvasLabel}>{t("Preview")}</span>
        <Button asChild variant={selected.variant}>
          <a href={href}>{linkLabel}</a>
        </Button>
      </div>
      <ButtonSource
        key={selected.variant}
        variant={selected.variant}
        href={href}
        label={linkLabel}
      />
    </div>
  );
}
