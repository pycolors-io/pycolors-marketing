"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { Button } from "@pycolors/ui";
import { ChevronDown, FolderOpen, Search } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";

import { EmptyStatePanel } from "@/content/blocks/feedback/empty-state-panel";
import styles from "./empty-state-panel-example.module.css";

export function EmptyStatePanelExample() {
  const tSite = useCopy();

  const exampleId = React.useId();
  const [scenario, setScenario] = React.useState("first-use");
  const [showSample, setShowSample] = React.useState(false);
  const resultsHeading = React.useRef<HTMLHeadingElement>(null);
  const noResults = scenario === "no-results";

  // This demo, not the Block, owns focus after replacing its action controls.
  React.useEffect(() => {
    if (showSample) resultsHeading.current?.focus();
  }, [showSample]);

  return (
    <div className={`${styles.example} w-full min-w-0 space-y-6`}>
      <p className={`${styles.note} text-sm text-muted-foreground`}>
        {tSite(
          "Fictional local example. No project is created, request sent or data saved. The controls only change the preview below.",
        )}
      </p>
      <div className={`${styles.controls} flex flex-wrap items-end gap-3`}>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor={exampleId}>
            {tSite("Example scenario")}
          </label>
          <span className="relative inline-grid min-w-24 max-w-full">
            <select
              id={exampleId}
              value={scenario}
              onChange={(event) => {
                setScenario(event.target.value);
                setShowSample(false);
              }}
              className="h-11 w-full min-w-0 appearance-none truncate rounded-[5px] border border-input bg-background py-2 pl-3 pr-9 text-base leading-5 text-foreground shadow-xs outline-none transition-colors hover:border-border focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm motion-reduce:transition-none"
            >
              <option value="first-use">{tSite("First use")}</option>
              <option value="no-results">{tSite("No matching results")}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowSample(false)}
        >
          {tSite("Reset example")}
        </Button>
      </div>

      {showSample ? (
        <section
          aria-labelledby={`${exampleId}-results`}
          className={`${styles.results} rounded-xl border border-border bg-card p-6`}
        >
          <h2
            id={`${exampleId}-results`}
            ref={resultsHeading}
            tabIndex={-1}
            className="text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {tSite("Example projects")}
          </h2>
          <ul className="mt-4 list-disc pl-5 text-sm">
            <li>
              <FolderOpen aria-hidden="true" className={styles.resultIcon} />
              {tSite("Launch checklist — fictional sample")}
            </li>
          </ul>
        </section>
      ) : (
        <EmptyStatePanel
          className={styles.project}
          id={`${exampleId}-projects`}
          heading={tSite("Example projects")}
          icon={
            <span className={styles.illustration}>
              {noResults ? <Search /> : <FolderOpen />}
            </span>
          }
          title={tSite(
            noResults ? "No projects match your filters" : "Start a project",
          )}
          description={tSite(
            noResults
              ? "Clear the example filters to show the fictional project. Your application would own the real query and results."
              : "Give your workspace its first project. This preview only reveals a fictional sample; it does not create a record.",
          )}
          primaryAction={
            <Button type="button" onClick={() => setShowSample(true)}>
              {tSite(
                noResults ? "Clear example filters" : "Show sample project",
              )}
            </Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link href="/docs/ui/installation">{tSite("Read UI setup")}</Link>
            </Button>
          }
        />
      )}

      <details className="space-y-4">
        <summary className="cursor-pointer text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {tSite("No-action and disabled-action examples")}
        </summary>
        <EmptyStatePanel
          id={`${exampleId}-activity`}
          heading={tSite("Example activity")}
          title={tSite("Nothing to show yet")}
          description={tSite(
            "There is no useful action to offer here. Omit both actions rather than showing a disabled placeholder.",
          )}
        />
        <EmptyStatePanel
          id={`${exampleId}-reports`}
          heading={tSite("Example reports with a longer workspace heading")}
          title={tSite("Your report workspace is waiting for its first entry")}
          description={tSite(
            "This intentionally longer description demonstrates content wrapping. A disabled control is presentation only, never proof of a permission or a substitute for server-side authorization.",
          )}
          primaryAction={
            <Button disabled type="button">
              {tSite("Unavailable in this example")}
            </Button>
          }
        />
      </details>
    </div>
  );
}
