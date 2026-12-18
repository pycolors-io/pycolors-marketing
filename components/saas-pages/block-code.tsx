"use client";

import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { SiteButton } from "@/components/site-button";
import { CopyBlockPrompt } from "@/components/marketing/blocks/copy-block-prompt";
import type { BlockId } from "@/lib/blocks/measurement";
import type { BlockSource } from "@/lib/blocks/source";
import { useCopy } from "@/lib/i18n/use-copy";

const SourceExplorer = dynamic(() =>
  import("@/components/marketing/blocks/block-source-explorer").then(
    (module) => module.BlockSourceExplorer,
  ),
);

export function BlockCode({
  blockId,
  titleId,
  source,
  prompt,
}: {
  blockId: BlockId;
  titleId: string;
  source: BlockSource;
  prompt: string | null;
}) {
  const t = useCopy();
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <SiteButton
        type="button"
        variant="outline"
        size="sm"
        className="min-h-10"
        aria-describedby={titleId}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        data-catalog-action={open ? undefined : "code"}
      >
        {t("Code & ZIP")}{" "}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={open ? "rotate-180" : ""}
        />
      </SiteButton>
      <div
        id={id}
        hidden={!open}
        className="min-w-0 basis-full rounded-md border border-border-subtle"
      >
        {open && <SourceExplorer blockId={blockId} source={source} active />}
        {prompt && (
          <div className="border-t border-border-subtle p-3">
            <CopyBlockPrompt prompt={prompt} />
          </div>
        )}
      </div>
    </>
  );
}
