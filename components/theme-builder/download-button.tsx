"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import { useState } from "react";
import { Download } from "lucide-react";
import { SiteButton as Button } from "@/components/site-button";
import {
  trackMoneyPathEvent,
  type PythonDownloadStatus,
} from "@/lib/analytics";
import { downloadThemeFile, type ThemeFile } from "./theme-file";

export function DownloadButton({
  file,
  label,
  pythonDownload,
  errorMessage = "Download could not start. Use Copy or select the code instead.",
}: Readonly<{
  file: ThemeFile;
  label: string;
  pythonDownload?: PythonDownloadStatus;
  errorMessage?: string;
}>) {
  const tSite = useCopy();

  const [result, setResult] = useState<{
    content: string;
    fileName: string;
    message: string;
    error: boolean;
  } | null>(null);
  const current =
    result?.content === file.content && result.fileName === file.fileName
      ? result
      : null;

  function handleDownload() {
    try {
      downloadThemeFile(file);
    } catch {
      setResult({ ...file, message: errorMessage, error: true });
      return;
    }
    setResult({ ...file, message: "Download requested.", error: false });
    if (pythonDownload) {
      trackMoneyPathEvent({
        event: "python_engagement",
        status: pythonDownload,
      });
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-[5px]"
        onClick={handleDownload}
      >
        <Download aria-hidden="true" />
        {tSite(label)}
      </Button>
      <p
        role="status"
        aria-live="polite"
        className={`max-w-64 text-xs ${current?.error ? "text-destructive" : "text-muted-foreground"} empty:sr-only`}
      >
        {tSite(current?.message ?? "")}
      </p>
    </div>
  );
}
