"use client";

import { useState } from "react";
import { Check, Pin } from "lucide-react";
import {
  AIComposer,
  AIMessageActions,
  Button,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@pycolors/ui";
import { useCopy } from "@/lib/i18n/use-copy";

export function PinSpecimen() {
  const t = useCopy();
  const [pinned, setPinned] = useState(false);
  return (
    <Button aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
      {pinned ? <Check aria-hidden="true" /> : <Pin aria-hidden="true" />}
      {t(pinned ? "Pinned" : "Pin project")}
    </Button>
  );
}

export function PageSpecimen() {
  const t = useCopy();
  const [page, setPage] = useState(1);
  return (
    <Pagination aria-label={t("Pagination")}>
      <PaginationContent>
        {[1, 2, 3].map((n) => (
          <PaginationItem key={n}>
            <PaginationLink
              aria-label={t("Page {value0}", { value0: n })}
              isActive={n === page}
              onClick={() => setPage(n)}
            >
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  );
}

export function ComposerSpecimen() {
  const t = useCopy();
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  return (
    <div className="w-full">
      <AIComposer
        aria-label={t("Sample message")}
        size="sm"
        rows={1}
        className="min-h-11"
        resize="none"
        placeholder={t("Write a message…")}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onSubmit={() => {
          setMessage(draft);
          setDraft("");
        }}
        submitLabel={t("Send")}
      />
      <p className="break-all pt-1 text-xs text-muted-foreground" role="status">
        {message}
      </p>
    </div>
  );
}

export function CopySpecimen() {
  const t = useCopy();
  const text = t("Your draft is ready.");
  return (
    <div className="w-full rounded-md border border-border bg-background px-3 py-2">
      <p className="text-sm">{text}</p>
      <AIMessageActions
        value={text}
        copyLabel={t("Copy")}
        copyAriaLabel={t("Copy message")}
        pendingLabel={t("Copying…")}
        successLabel={t("Copied.")}
        errorLabel={t("Could not copy. Select the text to copy it manually.")}
        onCopy={(value) => navigator.clipboard.writeText(value)}
      />
    </div>
  );
}
