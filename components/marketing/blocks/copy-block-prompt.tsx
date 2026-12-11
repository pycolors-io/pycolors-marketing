"use client";

import { Copy } from "lucide-react";
import { useId, useRef, useState } from "react";
import { copyCommand } from "@/components/docs/copyable-command";
import { SiteButton } from "@/components/site-button";
import { useCopy } from "@/lib/i18n/use-copy";

export function CopyBlockPrompt({ prompt }: Readonly<{ prompt: string }>) {
  const t = useCopy();
  const fieldId = useId();
  const pending = useRef(false);
  const [status, setStatus] = useState<
    "idle" | "copying" | "success" | "failure"
  >("idle");

  async function copyPrompt() {
    if (pending.current) return;
    pending.current = true;
    setStatus("copying");
    const result = await copyCommand(prompt);
    pending.current = false;
    setStatus(result.kind);
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <SiteButton
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10"
          onClick={copyPrompt}
          aria-busy={status === "copying"}
          aria-disabled={status === "copying"}
        >
          <Copy aria-hidden="true" className="size-4" />
          {t("Copy prompt")}
        </SiteButton>
        <p role="status" className="text-sm text-muted-foreground">
          {status === "success"
            ? t("Prompt copied.")
            : status === "failure"
              ? t(
                  "Clipboard unavailable. Select the prompt below and copy it manually.",
                )
              : ""}
        </p>
      </div>
      {status === "failure" ? (
        <div className="grid gap-1">
          <label
            htmlFor={fieldId}
            className="text-sm font-medium text-foreground"
          >
            {t("Integration prompt")}
          </label>
          <textarea
            id={fieldId}
            readOnly
            rows={5}
            value={prompt}
            onFocus={(event) => event.currentTarget.select()}
            className="w-full min-w-0 rounded-md border border-border bg-background p-3 font-mono text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
      ) : null}
    </div>
  );
}
