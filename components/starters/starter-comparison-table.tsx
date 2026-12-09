import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowRight,
  ArrowLeftRight,
  Code2,
  SlidersHorizontal,
} from "lucide-react";
import {
  PRODUCT_DISPLAY,
  STARTER_FREE_PRICE_LABEL,
} from "@/lib/products/public-catalog";
import styles from "./starter-pro.module.css";
import plans from "./starter-comparison-plans.module.css";

// Compare shipped foundations, not a customer's configured deployment.
// Offer, license, and support terms remain in their existing sources.
const comparisonRows = [
  {
    label: "Product interface",
    free: "Dashboard, settings, billing UI, and a local project workflow: create, view details, rename, and delete.",
    pro: "Persisted workspace dashboard, editable profile, notifications, English/French and Customize.",
  },
  {
    label: "Authentication",
    free: "Mocked auth screens; no real account or session is created.",
    pro: "Better Auth email/password and Google/GitHub OAuth; configure your providers.",
  },
  {
    label: "Session and access checks",
    free: "UI structure only; add real session checks and authorization.",
    pro: "Server-revocable sessions, workspace roles and ownership-aware account lifecycle; extend permissions for your product.",
  },
  {
    label: "Stripe billing",
    free: "Mock plans and invoices; no Stripe Checkout or customer portal integration.",
    pro: "Personal Checkout, portal, invoice history and reconciled webhooks; configure and test your Stripe account.",
  },
  {
    label: "Data persistence",
    free: "Projects persist in this browser's localStorage when available; no shared database or cross-device synchronization.",
    pro: "Prisma + PostgreSQL foundations for accounts, workspaces, projects, assigned tasks, due dates and comments; wire your own domain data.",
  },
  {
    label: "Mobile experience",
    free: "Responsive web UI.",
    pro: "Responsive UI plus installable PWA foundations; auth and billing stay online-first.",
  },
  {
    label: "Source access",
    free: "Clone the public Starter Free repository.",
    pro: "Download the ZIP through your purchase claim email; access recovery is available.",
  },
  {
    label: "Validation and handover",
    free: "Frontend examples and repository checks.",
    pro: "Isolated ZIP acceptance, FR/EN browser suites, health probes, restore drill and customization/upgrade guides.",
  },
  {
    label: "Work you still own",
    free: "Build the integrations and product logic, then deploy and operate your app.",
    pro: "Configure and validate the integrations, build your product logic, then deploy and operate your app.",
  },
] as const;

export function StarterComparisonTable({
  appearance = "default",
}: Readonly<{
  /** `plans` renders Vercel-style plan columns with button actions. */
  appearance?: "default" | "plans";
}> = {}): React.ReactElement {
  const tSite = useCopy();
  const isPlans = appearance === "plans";

  return (
    <div
      data-comparison-appearance={appearance}
      className={`min-w-0 overflow-hidden rounded-[5px] border border-border-subtle bg-background ${isPlans ? plans.root : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border-subtle px-5 py-4 sm:px-6">
        <p className="text-xs font-medium text-foreground">
          {tSite("Same UI foundation. Different integration depth.")}
        </p>
        <span className="flex items-center gap-2 text-xs text-muted-foreground md:hidden">
          <ArrowLeftRight className="size-3.5" aria-hidden="true" />
          {tSite("Scroll to compare")}
        </span>
        <span className="hidden text-xs text-muted-foreground md:inline">
          {tSite("Compare what ships")}
        </span>
      </div>
      <div
        role="region"
        aria-label={tSite(
          "Starter comparison, scroll horizontally for all columns",
        )}
        tabIndex={0}
        className="relative overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <table
          className={`${isPlans ? plans.table : styles.comparisonTable} w-full min-w-[40rem] table-fixed border-collapse text-left text-sm`}
          aria-describedby="starter-comparison-setup"
        >
          <caption className="sr-only">
            {tSite("Compare Starter Free and Starter Pro")}
          </caption>
          <thead>
            <tr className="align-top">
              <th
                scope="col"
                className="w-[22%] bg-background px-4 py-6 text-xs font-medium text-muted-foreground sm:sticky sm:left-0 sm:z-10 sm:px-6"
              >
                {tSite("Capability")}
              </th>
              <th
                scope="col"
                aria-labelledby="comparison-free-name"
                className="px-5 py-6 font-normal sm:px-6 sm:py-8"
              >
                <span
                  id="comparison-free-name"
                  className="block font-brand text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  {tSite("Starter Free")}
                </span>
                <p className="mt-2 max-w-64 text-sm leading-6 text-muted-foreground">
                  {tSite("Explore screens and validate your workflows.")}
                </p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xl font-semibold tracking-tight">
                    {tSite(STARTER_FREE_PRICE_LABEL)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tSite("Public repository")}
                  </span>
                </p>
                <Link
                  href="/starters/free"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[5px] text-xs font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {tSite("Explore Starter Free")}
                  {tSite(" ")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </th>
              <th
                scope="col"
                aria-labelledby="comparison-pro-name"
                className="px-5 py-6 font-normal sm:px-6 sm:py-8"
              >
                <span
                  id="comparison-pro-name"
                  className="block font-brand text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  {tSite("Starter Pro")}
                </span>
                <p className="mt-2 max-w-64 text-sm leading-6 text-muted-foreground">
                  {tSite(
                    "Build on real auth, billing and database foundations.",
                  )}
                </p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xl font-semibold tracking-tight">
                    {tSite(PRODUCT_DISPLAY["starter-pro"].priceLabel)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {tSite("One-time payment")}
                  </span>
                </p>
                <Link
                  href="/docs/starter/upgrade"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[5px] text-xs font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {tSite("Plan the upgrade from Free")}
                  {tSite(" ")}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr
                key={row.label}
                className="border-t border-border-subtle align-top"
              >
                <th
                  scope="row"
                  className="bg-background px-4 py-5 text-xs font-medium leading-6 sm:sticky sm:left-0 sm:z-10 sm:px-6 sm:text-sm"
                >
                  {tSite(row.label)}
                </th>
                <td className="px-5 py-5 leading-6 text-muted-foreground sm:px-6">
                  {tSite(row.free)}
                </td>
                <td className="px-5 py-5 leading-6 sm:px-6">
                  {tSite(row.pro)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid border-t border-border-subtle md:grid-cols-2">
        <div className="p-5 sm:p-6">
          <h3 className="flex items-center gap-2.5 text-sm font-medium">
            <SlidersHorizontal
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            {tSite("Before you launch")}
          </h3>
          <p
            id="starter-comparison-setup"
            className="mt-3 text-sm leading-7 text-muted-foreground"
          >
            {tSite(
              "Starter Pro is source code, not a hosted service. You still configure PostgreSQL, auth, email, and Stripe, validate the integrations, and complete the production checklist. Buying Pro does not provision or deploy your app.",
            )}
          </p>
          <Link
            href="/docs/starter-pro/production-checklist"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-[5px] text-xs font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {tSite("Review production responsibilities")}
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
        <div className="border-t border-border-subtle p-5 sm:p-6 md:border-l md:border-t-0">
          <h3 className="flex items-center gap-2.5 text-sm font-medium">
            <Code2
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            {tSite("Moving from Free to Pro")}
          </h3>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {tSite(
              "Stay on Free while validating screens and workflows. Choose Pro when real accounts and payments become the next implementation step. Pro is separate source code to configure. Bring your existing UI work across deliberately; buying Pro does not automatically migrate your app or data. It does not unlock the running Free demo.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
