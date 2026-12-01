"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { cn } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";
import { Check, Copy } from "lucide-react";
import design from "./docs-article.module.css";

type ClipboardWriter = Pick<Clipboard, "writeText">;

type CopyStatus = Readonly<{
  kind: "idle" | "success" | "failure";
  message: string;
}>;

const IDLE_STATUS = { kind: "idle", message: "" } as const;
const COPY_SUCCESS = {
  kind: "success",
  message: "Command copied.",
} as const;
const COPY_FAILURE = {
  kind: "failure",
  message: "Copy unavailable. Select the command and copy it manually.",
} as const;

function browserClipboard(): ClipboardWriter | undefined {
  if (typeof navigator === "undefined") return undefined;

  try {
    return navigator.clipboard;
  } catch {
    return undefined;
  }
}

export async function copyCommand(
  command: string,
  clipboard: ClipboardWriter | undefined = browserClipboard(),
): Promise<CopyStatus> {
  if (clipboard === undefined || typeof clipboard.writeText !== "function") {
    return COPY_FAILURE;
  }

  try {
    await clipboard.writeText(command);
    return COPY_SUCCESS;
  } catch {
    return COPY_FAILURE;
  }
}

type CopyableCommandProps = Readonly<{
  command: string;
  className?: string;
}>;

export function CopyableCommand({ command, className }: CopyableCommandProps) {
  const tSite = useCopy();

  const [status, setStatus] = React.useState<CopyStatus>(IDLE_STATUS);

  async function handleCopy() {
    setStatus(IDLE_STATUS);
    setStatus(await copyCommand(command));
  }

  return (
    <div
      className={cn(
        design.commandBlock,
        "not-prose my-6 overflow-hidden rounded-lg border border-border-subtle bg-card",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle bg-muted/25 px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">
          {tSite("Terminal")}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-w-32 gap-2"
          onClick={handleCopy}
        >
          {status.kind === "success" ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
          {tSite(status.kind === "success" ? "Copied" : "Copy command")}
        </Button>
      </div>
      <pre
        className="overflow-x-auto px-4 py-4 leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        aria-label={tSite("Terminal command")}
        tabIndex={0}
      >
        <code className="font-mono text-sm text-foreground">{command}</code>
      </pre>
      {status.message ? (
        <p
          aria-live="polite"
          role="status"
          className="border-t border-border px-4 py-2 text-xs text-muted-foreground"
        >
          {tSite(status.message)}
        </p>
      ) : null}
    </div>
  );
}
