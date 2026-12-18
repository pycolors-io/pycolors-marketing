import * as React from "react";
import { ArrowRight, FolderKanban, Orbit } from "lucide-react";
import { Button, Card, cn } from "@pycolors/ui";
import { DataTableQueryExample } from "@/components/docs/blocks/data-table-example";
import { MarketingCheckItem } from "@/components/marketing/check-item";
import { useCopy } from "@/lib/i18n/use-copy";

function OrbitWordmark() {
  const tSite = useCopy();
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
        <Orbit aria-hidden="true" className="size-5" />
      </span>
      {tSite("Orbit")}
    </span>
  );
}

export function BrandedTable() {
  const tSite = useCopy();
  return (
    <div
      className={cn(
        "mx-auto w-full min-w-0 max-w-5xl space-y-6 p-4 sm:p-8 lg:p-10",
        "[&_button]:min-h-11 [&_input]:min-h-11 max-sm:[&_[data-slot=data-table-filters]>label]:w-full max-sm:[&_caption]:sr-only",
        "[&_[aria-current=page]]:bg-primary [&_[aria-current=page]]:text-primary-foreground [&_[aria-current=page]]:opacity-100",
        "[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-foreground",
      )}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <OrbitWordmark />
        <h2 className="border-l border-border pl-3 font-medium">
          {tSite("Client directory")}
        </h2>
      </div>
      <DataTableQueryExample />
    </div>
  );
}

function ProjectSnapshot() {
  const tSite = useCopy();
  const projects = [
    { client: "Northwind", name: tSite("Client portal"), done: 7, total: 8 },
    { client: "Contoso", name: tSite("Mobile app"), done: 6, total: 10 },
    { client: "Fabrikam", name: tSite("Launch campaign"), done: 2, total: 6 },
  ];

  return (
    <Card className="min-w-0 border-border p-5 shadow-sm @4xl:p-7">
      <h3 className="flex items-center gap-2 border-b border-border pb-4 font-semibold">
        <FolderKanban aria-hidden="true" className="size-4" />
        {tSite("Active projects")}
      </h3>
      <ul className="space-y-5 pt-4">
        {projects.map(({ client, name, done, total }) => (
          <li key={client}>
            <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>{tSite(client)}</span>
              <span className="tabular-nums">
                {tSite("{value0} of {value1} tasks", {
                  value0: done,
                  value1: total,
                })}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium">{name}</p>
            <div
              aria-hidden="true"
              className="mt-2 h-1.5 rounded-full bg-border"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function BrandedMarketing({
  onPreviewProjects,
}: Readonly<{ onPreviewProjects: () => void }>) {
  const tSite = useCopy();
  return (
    <div className="@container mx-auto w-full min-w-0 max-w-6xl">
      <div className="grid items-center gap-8 px-5 py-8 @2xl:grid-cols-2 @2xl:px-8 @2xl:py-12 @4xl:gap-16 @4xl:px-14 @4xl:py-20">
        <div>
          <OrbitWordmark />
          <h2 className="mt-6 max-w-[16ch] text-balance text-3xl font-semibold leading-[1.08] tracking-tight @2xl:text-4xl @4xl:text-5xl">
            {tSite("See where every project stands.")}
          </h2>
          <ul className="mt-5 space-y-2">
            <MarketingCheckItem>
              {tSite("Switch from list to Kanban.")}
            </MarketingCheckItem>
            <MarketingCheckItem>
              {tSite("Reopen your saved views.")}
            </MarketingCheckItem>
          </ul>
          <Button
            type="button"
            className="mt-7 min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none"
            size="lg"
            onClick={onPreviewProjects}
          >
            {tSite("Explore Projects")}
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        <ProjectSnapshot />
      </div>
    </div>
  );
}
