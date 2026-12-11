export const projectsCatalogProduct = {
  range: "PyColors UI Pro",
  packLabel: "Projects pack",
} as const;

export const projectsCategories = [
  { id: "project-organization", title: "Project organization" },
  { id: "details-and-forms", title: "Details and forms" },
  { id: "tracking-and-activity", title: "Tracking and activity" },
] as const;

export const projectsCompositionKindLabels = {
  component: "Workspace component",
  block: "Application block",
  view: "Pack view",
} as const;

interface PreviewImage {
  file: string;
  width: number;
  height: number;
}

export interface ProjectsComposition {
  file: string;
  category: (typeof projectsCategories)[number]["id"];
  catalogCategory: "data" | "account";
  /** Order within the collection group, independent of the pack's contents list. */
  categoryOrder: number;
  kind: keyof typeof projectsCompositionKindLabels;
  integration: "workspace" | "standalone";
  view?: "board" | "activity" | "overview";
  sourcePath: string;
  width: number;
  height: number;
  /** Card crop when the full-size image used on the detail page is too dense. */
  cardPreview?: PreviewImage & { mobile?: PreviewImage; alt?: string };
  title: string;
  summary?: string;
  body: string;
  alt: string;
  interactions: string;
  contract: string;
}

export const projectsPackHref = "/ui-pro/projects";
export const projectsPricingHref = "/pricing#ui-pro-projects";
export const projectsGuideHref = "/docs/guides/projects";

export function projectsCompositionHref(file: string) {
  return `/ui-pro/components/${file}`;
}

export function projectsScreenshot(file: string, locale: string) {
  return `/images/ui-pro/${file}${locale === "fr" ? "-fr" : ""}.webp`;
}

export const projectsCompositions: readonly ProjectsComposition[] = [
  {
    file: "projects-list",
    catalogCategory: "data",
    cardPreview: {
      file: "projects-list-card",
      width: 1376,
      height: 984,
      mobile: { file: "projects-list-card-mobile", width: 734, height: 1092 },
      alt: "A project list with search, status and sort controls above the project records.",
    },
    category: "project-organization",
    categoryOrder: 1,
    kind: "view",
    integration: "workspace",
    interactions: "Search, filter, sort and change pages.",
    contract:
      "Provide records or an already filtered server page with its total.",
    sourcePath: "src/project-directory.tsx",
    width: 1728,
    height: 1390,
    title: "Project directory",
    body: "Find projects with search, status filters, sorting, and pagination.",
    alt: "The Projects directory with search, status, and sort controls above the project list.",
  },
  {
    file: "project-details",
    catalogCategory: "data",
    category: "details-and-forms",
    categoryOrder: 1,
    kind: "component",
    integration: "workspace",
    interactions:
      "Open a project, inspect its fields and return to the originating control.",
    contract:
      "Provide the selected project and edit permission where applicable.",
    sourcePath: "src/project-details.tsx",
    width: 1072,
    height: 1024,
    title: "Project details",
    body: "See who owns a project, its status, and its delivery date and task progress when supplied.",
    alt: "Atlas design system project details with its owner, target date and completed tasks.",
  },
  {
    file: "project-editor",
    catalogCategory: "data",
    category: "details-and-forms",
    categoryOrder: 2,
    kind: "component",
    integration: "workspace",
    interactions:
      "Edit the project name and save. Try saving a new project with an empty name to see the validation message.",
    contract:
      "Connect onCreate and onUpdate to your authorised write operations.",
    sourcePath: "src/project-editor.tsx",
    width: 1024,
    height: 968,
    title: "Project editor",
    summary: "Create a project or update its name, status and description.",
    body: "Create or edit a project with the same form and the save actions supplied by your app.",
    alt: "The Atlas design system edit form with fields for the project name, status, and description.",
  },
  {
    file: "project-views",
    catalogCategory: "data",
    cardPreview: {
      file: "project-views-card",
      width: 932,
      height: 900,
      alt: "Two saved views in the open panel, with the active status filter and its first matching project.",
    },
    category: "project-organization",
    categoryOrder: 4,
    kind: "component",
    integration: "workspace",
    interactions:
      "Save, restore and remove a named combination of filters and sort order.",
    contract:
      "Supply user-scoped view storage when named views need to persist.",
    sourcePath: "src/project-views.tsx",
    width: 840,
    height: 430,
    title: "Saved views",
    body: "Name a view and restore its search, filters, and sort order in one step.",
    alt: "The saved views panel, showing an active-project view and the form for saving another view.",
  },
  {
    file: "project-board",
    catalogCategory: "account",
    cardPreview: {
      file: "project-board-card",
      width: 948,
      height: 622,
      alt: "Active and trial projects in adjacent Kanban columns, with owners and controls for changing status.",
    },
    category: "project-organization",
    categoryOrder: 2,
    kind: "view",
    integration: "standalone",
    view: "board",
    sourcePath: "src/project-board.tsx",
    width: 1440,
    height: 900,
    title: "Project board",
    body: "Move projects between status columns and open their details from each card.",
    alt: "Projects Kanban board with status columns and controls for moving cards.",
    interactions:
      "Choose a destination status and confirm the move. Try a failed move and retry from the original column.",
    contract:
      "Provide status options, card permissions and an asynchronous move. Mark partial collections explicitly.",
  },
  {
    file: "project-activity",
    catalogCategory: "account",
    cardPreview: {
      file: "project-activity-card",
      width: 988,
      height: 562,
      alt: "Area chart showing the daily count of loaded project events over seven days.",
    },
    category: "tracking-and-activity",
    categoryOrder: 3,
    kind: "block",
    integration: "standalone",
    view: "activity",
    sourcePath: "src/project-activity.tsx",
    width: 1136,
    height: 724,
    title: "Project activity",
    body: "Track project activity by day and inspect the changes behind it.",
    alt: "Activity chart above the project event history, with filters for project and action.",
    interactions:
      "Filter the chart by project or action, inspect a daily count, and expand individual events.",
    contract:
      "Provide typed events, timestamps and an optional loader. Filters describe the events already loaded.",
  },
  {
    file: "project-overview",
    catalogCategory: "data",
    cardPreview: {
      file: "project-overview-card",
      width: 1440,
      height: 1060,
      alt: "Portfolio showing eight projects and task counts for the five projects reporting progress.",
    },
    category: "tracking-and-activity",
    categoryOrder: 1,
    kind: "view",
    integration: "standalone",
    view: "overview",
    sourcePath: "src/project-overview.tsx",
    width: 2224,
    height: 1360,
    title: "Projects overview",
    body: "Review the portfolio by status, compare completed and remaining tasks, and open a recently updated project.",
    alt: "Portfolio with task totals, a breakdown by project status, and recent updates with their owners.",
    interactions:
      "Open a status to see its projects, or select a recent update to inspect the project’s delivery details.",
    contract:
      "Provide the complete portfolio or authoritative totals. Task coverage and recent updates come from the application.",
  },
  {
    file: "project-roadmap",
    category: "project-organization",
    catalogCategory: "data",
    categoryOrder: 3,
    kind: "block",
    integration: "standalone",
    sourcePath: "src/project-roadmap.tsx",
    width: 1200,
    height: 760,
    title: "Project roadmap",
    body: "Plan across projects on a quarterly timeline. Select a milestone to see its date, owner and delivery status.",
    alt: "Quarterly roadmap with dated milestones grouped by project.",
    interactions:
      "Move between quarters and select a milestone to inspect its delivery notes.",
    contract:
      "Supply dated milestones with stable project and milestone IDs. Periods use UTC calendar dates.",
  },
  {
    file: "project-allocation",
    category: "tracking-and-activity",
    catalogCategory: "data",
    categoryOrder: 2,
    kind: "block",
    integration: "standalone",
    sourcePath: "src/project-allocation.tsx",
    width: 1200,
    height: 760,
    title: "Project allocation matrix",
    body: "See who owns the projects in each status. Open a cell to inspect the records behind its count.",
    alt: "Matrix showing project counts by owner and status, including unassigned projects.",
    interactions:
      "Filter by owner, then select a count to see the matching projects. Check the unassigned row to find projects that need an owner.",
    contract:
      "Supply the records the viewer may see and their status options. Mark partial data so counts are scoped to the loaded projects.",
  },
];
