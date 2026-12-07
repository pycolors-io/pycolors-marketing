import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowLeftRight,
  Check,
  Database,
  FolderCode,
  KeyRound,
  Minus,
  PanelsTopLeft,
} from "lucide-react";
import { cn } from "@pycolors/ui";
import {
  PRODUCT_DISPLAY,
  STARTER_FREE_PRICE_LABEL,
} from "@/lib/products/public-catalog";
import styles from "./pricing-comparison-table.module.css";

// Compare shipped source, not a buyer's configured or deployed application.
const comparisonGroups = [
  {
    id: "pricing-interface",
    title: "Interface & experience",
    icon: PanelsTopLeft,
    rows: [
      {
        feature: "Marketing landing page",
        template: true,
        free: false,
        pro: false,
      },
      {
        feature: "Dashboard & settings",
        template: false,
        free: "Frontend screens",
        pro: "Persisted workspace data",
      },
      {
        feature: "Billing screens",
        template: false,
        free: "Mock plans & invoices",
        pro: "Integrated billing UI",
      },
      { feature: "Responsive layouts", template: true, free: true, pro: true },
      {
        feature: "Installable PWA",
        template: false,
        free: false,
        pro: "Install & offline foundations",
      },
    ],
  },
  {
    id: "pricing-access",
    title: "Authentication & access",
    icon: KeyRound,
    rows: [
      {
        feature: "Email & password sign-in",
        template: false,
        free: "Mock screens only",
        pro: "Better Auth credentials",
      },
      {
        feature: "Google & GitHub OAuth",
        template: false,
        free: false,
        pro: true,
      },
      {
        feature: "Verification & password reset",
        template: false,
        free: "Password recovery screen",
        pro: true,
      },
      {
        feature: "Sessions & protected routes",
        template: false,
        free: "UI structure only",
        pro: "Revocable sessions & workspace roles",
      },
    ],
  },
  {
    id: "pricing-billing-data",
    title: "Billing & data",
    icon: Database,
    rows: [
      {
        feature: "Stripe Checkout & portal",
        template: false,
        free: false,
        pro: true,
      },
      {
        feature: "Subscription webhooks",
        template: false,
        free: false,
        pro: true,
      },
      {
        feature: "Data persistence",
        template: false,
        free: "Mock data",
        pro: "Prisma + PostgreSQL",
      },
      {
        feature: "Transactional email",
        template: false,
        free: false,
        pro: "Resend integration",
      },
      {
        feature: "Tasks, due dates & discussions",
        template: false,
        free: false,
        pro: "Workspace-scoped persistence",
      },
    ],
  },
  {
    id: "pricing-ownership",
    title: "Source & ownership",
    icon: FolderCode,
    rows: [
      {
        feature: "Full product source code",
        template: true,
        free: true,
        pro: true,
      },
      {
        feature: "Source access",
        template: "Purchase claim email",
        free: "Public repository",
        pro: "Purchase claim email",
      },
      {
        feature: "Commercial usage",
        template: "Included; see license",
        free: "Review repository license",
        pro: "Included; see license",
      },
      {
        feature: "Your next step",
        template: "Customize & deploy",
        free: "Build your integrations",
        pro: "Configure & validate services",
      },
    ],
  },
] as const;

function ComparisonValue({ value }: { readonly value: string | boolean }) {
  const tSite = useCopy();

  if (typeof value === "string") return tSite(value);

  return (
    <span
      data-pricing-included={value}
      className="inline-flex items-center justify-center"
    >
      {value ? (
        <Check className="size-4 text-foreground" aria-hidden="true" />
      ) : (
        <Minus className="size-4 text-muted-foreground" aria-hidden="true" />
      )}
      <span className="sr-only">
        {tSite(value ? "Included" : "Not included")}
      </span>
    </span>
  );
}

export function PricingComparisonTable() {
  const tSite = useCopy();

  return (
    <div className={cn("min-w-0", styles.comparison)}>
      <nav className={styles.groupNav} aria-label={tSite("Compare features")}>
        {comparisonGroups.map((group) => (
          <a key={group.id} href={`#${group.id}`}>
            {tSite(group.title)}
          </a>
        ))}
      </nav>
      <p
        id="pricing-scroll-hint"
        className={cn(
          "mb-3 text-xs text-muted-foreground lg:hidden",
          styles.hint,
        )}
      >
        <ArrowLeftRight className={styles.hintIcon} aria-hidden="true" />
        {tSite("Scroll horizontally to compare all three products.")}
      </p>
      <div
        role="region"
        aria-label={tSite(
          "Product comparison, scroll horizontally for all columns",
        )}
        tabIndex={0}
        className={cn(
          "relative scroll-mt-20 overflow-x-auto rounded-[5px] border border-border-subtle focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
          styles.viewport,
        )}
      >
        <table
          className="w-full min-w-[48rem] border-collapse text-left text-sm"
          aria-describedby="pricing-setup-note"
        >
          <caption className="sr-only">
            {tSite(
              "Compare NA-AI Landing, Starter Free and Starter Pro features",
            )}
          </caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th
                scope="col"
                className="sticky left-0 z-10 w-1/4 min-w-36 bg-surface p-5 align-bottom font-medium"
              >
                {tSite("Features")}
                <p className="mt-2 text-xs font-normal text-muted-foreground">
                  {tSite("Included in the source code")}
                </p>
              </th>
              {[
                [
                  "NA-AI Landing",
                  PRODUCT_DISPLAY["na-ai-landing"].priceLabel,
                  "One-time payment",
                  "template",
                ],
                [
                  "Starter Free",
                  STARTER_FREE_PRICE_LABEL,
                  "Public repository",
                  "free",
                ],
                [
                  "Starter Pro",
                  PRODUCT_DISPLAY["starter-pro"].priceLabel,
                  "One-time payment",
                  "web",
                ],
              ].map(([name, price, payment, accent]) => (
                <th
                  key={name}
                  scope="col"
                  data-mono-accent={accent}
                  className={cn(
                    "w-1/4 p-5 text-center font-semibold",
                    name === "Starter Pro" ? "bg-pro-surface" : "bg-surface",
                  )}
                >
                  {tSite(name)}
                  <p className="mt-3 text-xl tracking-tight">{tSite(price)}</p>
                  <p className="mt-1 text-xs font-normal text-muted-foreground">
                    {tSite(payment)}
                  </p>
                </th>
              ))}
            </tr>
          </thead>
          {comparisonGroups.map((group) => (
            <tbody key={group.id} aria-labelledby={group.id}>
              <tr className="border-y border-border-subtle bg-surface-muted">
                <th
                  id={group.id}
                  tabIndex={-1}
                  colSpan={4}
                  scope="rowgroup"
                  className="px-5 py-3 text-xs font-semibold"
                >
                  <span className="sticky left-5">
                    <group.icon
                      className={styles.groupIcon}
                      aria-hidden="true"
                    />
                    {tSite(group.title)}
                  </span>
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr
                  key={row.feature}
                  className="border-b border-border-subtle last:border-b-0"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-surface px-5 py-4 text-xs font-medium leading-6 sm:text-sm"
                  >
                    {tSite(row.feature)}
                  </th>
                  <td className="bg-surface px-5 py-4 text-center text-xs leading-6 text-muted-foreground sm:text-sm">
                    <ComparisonValue value={row.template} />
                  </td>
                  <td className="bg-surface px-5 py-4 text-center text-xs leading-6 text-muted-foreground sm:text-sm">
                    <ComparisonValue value={row.free} />
                  </td>
                  <td className="bg-pro-surface px-5 py-4 text-center text-xs leading-6 sm:text-sm">
                    <ComparisonValue value={row.pro} />
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        <span
          aria-hidden="true"
          data-pricing-included="true"
          className="font-medium text-foreground"
        >
          ✓
        </span>{" "}
        {tSite(" Included")}
        {tSite(" ")}
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        {tSite(" ")}
        {tSite("— Not included")}
      </p>
      <p
        id="pricing-setup-note"
        className="mt-5 max-w-4xl text-sm leading-7 text-muted-foreground"
      >
        {tSite(
          "Starter Pro is source code, not a hosted service. You still configure PostgreSQL, auth, email and Stripe, validate integrations, and deploy your app. Auth and billing stay online-first. Review the",
        )}
        {tSite(" ")}
        <Link
          href="/docs/starter-pro/production-checklist"
          className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {tSite("production checklist")}
        </Link>
        {tSite(" ")}
        {tSite("before launch.")}
      </p>
    </div>
  );
}
