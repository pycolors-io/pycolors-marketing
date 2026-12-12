"use client";

import * as React from "react";
import { Badge, Button, NativeSelect } from "@pycolors/ui";
import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "@/content/blocks/data/data-table";
import { DataTableQueryControls } from "@/content/blocks/data/data-table/query-controls";
import { StatsOverview } from "@/content/blocks/data/stats-overview";
import { EmptyStatePanel } from "@/content/blocks/feedback/empty-state-panel";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./dashboard.module.css";

const pageSize = 4;
const initialProjects = [
  { id: 1, name: "Client portal", lead: "Alex Morgan", paused: false },
  { id: 2, name: "Mobile app", lead: "Jordan Lee", paused: false },
  { id: 3, name: "Launch campaign", lead: "Casey Park", paused: true },
  { id: 4, name: "Design system", lead: "Alex Morgan", paused: false },
  { id: 5, name: "Help center", lead: "Casey Park", paused: false },
  { id: 6, name: "Data migration", lead: "Jordan Lee", paused: true },
  { id: 7, name: "Search index", lead: "Jordan Lee", paused: false },
  { id: 8, name: "Partner hub", lead: "Alex Morgan", paused: true },
];

type Project = (typeof initialProjects)[number];

export function Dashboard() {
  const t = useCopy();
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const summaryRef = React.useRef<HTMLParagraphElement>(null);
  const [projects, setProjects] = React.useState(initialProjects);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState("all");
  const [sort, setSort] = React.useState<DataTableSort | null>(null);
  const [page, setPage] = React.useState(1);
  const [message, setMessage] = React.useState("");

  const paused = projects.filter((project) => project.paused).length;
  const term = search.trim().toLocaleLowerCase(t.locale);
  const matching = projects
    .map((project) => ({ ...project, name: t(project.name) }))
    .filter(
      (project) =>
        (filter === "all" || project.paused === (filter === "paused")) &&
        `${project.name} ${project.lead}`
          .toLocaleLowerCase(t.locale)
          .includes(term),
    );

  if (sort) {
    const key = sort.columnId === "lead" ? "lead" : "name";
    matching.sort((a, b) => {
      const order = a[key].localeCompare(b[key], t.locale);
      return sort.direction === "asc" ? order : -order;
    });
  }

  const totalPages = Math.ceil(matching.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const start = (currentPage - 1) * pageSize;
  const rows = matching.slice(start, start + pageSize);

  function changePage(next: number) {
    setPage(next);
    setMessage("");
  }

  function togglePause(project: Project) {
    setProjects(
      projects.map((item) =>
        item.id === project.id ? { ...item, paused: !item.paused } : item,
      ),
    );
    setMessage(
      t(project.paused ? "{value0} resumed." : "{value0} paused.", {
        value0: project.name,
      }),
    );
    // A status filter removes the row and its focused button.
    if (filter !== "all") inputRef.current?.focus();
  }

  function status(project: Project) {
    return (
      <Badge variant={project.paused ? "outline" : "secondary"}>
        {t(project.paused ? "Paused" : "Active")}
      </Badge>
    );
  }

  const columns: DataTableColumn<Project>[] = [
    {
      id: "name",
      header: t("Project"),
      sortable: true,
      cell: (project) => (
        <>
          <span className="font-medium">{project.name}</span>
          <div className="mt-1 grid justify-items-start gap-1 text-xs text-muted-foreground @xl:hidden">
            {project.lead}
            {status(project)}
          </div>
        </>
      ),
    },
    {
      id: "lead",
      header: t("Project lead"),
      sortable: true,
      headerClassName: "hidden @xl:table-cell",
      cellClassName: "hidden @xl:table-cell",
      cell: (project) => project.lead,
    },
    {
      id: "status",
      header: t("Status"),
      headerClassName: "hidden @xl:table-cell",
      cellClassName: "hidden @xl:table-cell",
      cell: status,
    },
  ];

  return (
    <div className={`${styles.dashboard} @container min-w-0 space-y-4`}>
      <StatsOverview
        id={`${id}-overview`}
        heading={t("All workspace projects")}
        className="space-y-3"
        metrics={[
          { id: "all", label: t("Projects"), value: String(projects.length) },
          {
            id: "active",
            label: t("Active projects"),
            value: String(projects.length - paused),
          },
          { id: "paused", label: t("Paused projects"), value: String(paused) },
          {
            id: "leads",
            label: t("Project leads"),
            value: String(
              new Set(projects.map((project) => project.lead)).size,
            ),
          },
        ]}
      />
      <DataTableQueryControls
        query={{
          label: t("Project filters"),
          search: {
            label: t("Search projects"),
            placeholder: t("Name or project lead"),
            value: search,
            inputRef,
            onValueChange: (value) => {
              setSearch(value);
              changePage(1);
            },
          },
          filters: (
            <label className="flex w-full min-w-0 flex-col gap-1 text-sm">
              <span className="text-muted-foreground">
                {t("Project status")}
              </span>
              <NativeSelect
                className="h-11 shadow-none"
                value={filter}
                onChange={(event) => {
                  setFilter(event.currentTarget.value);
                  changePage(1);
                }}
              >
                <option value="all">{t("All statuses")}</option>
                <option value="active">{t("Active")}</option>
                <option value="paused">{t("Paused")}</option>
              </NativeSelect>
            </label>
          ),
          summary: (
            <p
              ref={summaryRef}
              role="status"
              tabIndex={-1}
              className="flex flex-wrap justify-between gap-x-3 text-xs"
            >
              {rows.length ? (
                t("Showing {value0}–{value1} of {value2}", {
                  value0: start + 1,
                  value1: start + rows.length,
                  value2: matching.length,
                })
              ) : (
                <span className="sr-only">{t("No matching projects")}</span>
              )}
              {message && <span className="text-foreground"> {message}</span>}
            </p>
          ),
        }}
      />
      {rows.length ? (
        <DataTable
          caption={t("Projects")}
          className="[&_caption]:sr-only"
          columns={columns}
          rows={rows}
          getRowId={(project) => project.id}
          emptyTitle={t("No matching projects")}
          sorting={{
            value: sort,
            ascendingLabel: t("Sort ascending"),
            descendingLabel: t("Sort descending"),
            onSortChange: (value) => {
              setSort(value);
              changePage(1);
            },
          }}
          rowActionsLabel={t("Actions")}
          renderRowActions={(project) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 w-24"
              aria-label={t(
                project.paused ? "Resume {value0}" : "Pause {value0}",
                { value0: project.name },
              )}
              onClick={() => togglePause(project)}
            >
              {t(project.paused ? "Resume" : "Pause")}
            </Button>
          )}
          pagination={{
            navigationLabel: t("Project pages"),
            previousLabel: t("Previous page"),
            nextLabel: t("Next page"),
            morePagesLabel: t("More pages"),
            page: currentPage,
            totalPages,
            onPageChange: (value) => {
              changePage(value);
              summaryRef.current?.focus();
            },
          }}
        />
      ) : (
        <EmptyStatePanel
          id={`${id}-empty`}
          heading={t("Search results")}
          title={t("No matching projects")}
          description={t("Try another name or change the project status.")}
          primaryAction={
            <Button
              type="button"
              className="min-h-11"
              onClick={() => {
                setSearch("");
                setFilter("all");
                changePage(1);
                inputRef.current?.focus();
              }}
            >
              {t("Clear filters")}
            </Button>
          }
        />
      )}
    </div>
  );
}
