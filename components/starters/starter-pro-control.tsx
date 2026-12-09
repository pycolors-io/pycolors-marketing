import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import { PycolorsMark } from "@/components/brand/pycolors-mark";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./starter-pro-control.module.css";

function AccessArt() {
  const tSite = useCopy();
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.artStack}>
        <span className={styles.chip}>
          <span className={styles.dot} data-tone="green" />
          {tSite("Owner")} · {tSite("Signed in")}
        </span>
        <span className={styles.chip} data-muted>
          <span className={styles.dot} />
          {tSite("Session revoked")}
        </span>
        <span className={styles.chip} data-solid>
          <Lock size={12} />
          {tSite("Protected routes")}
        </span>
      </div>
    </div>
  );
}

function BillingArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <ul className={styles.log}>
        {[
          "checkout.session.completed",
          "customer.subscription.updated",
          "invoice.paid",
        ].map((event) => (
          <li key={event}>
            <code>{event}</code>
            <Check size={12} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ValidationArt() {
  const tSite = useCopy();
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.field}>
        <span className={styles.fieldLabel}>{tSite("Workspace name")}</span>
        <span className={styles.fieldInput} data-invalid />
        <span className={styles.fieldError}>{tSite("Name is required")}</span>
      </div>
    </div>
  );
}

function OperationsArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <ul className={styles.log} data-terminal>
        {[
          "GET /api/health",
          "GET /api/readiness",
          "pnpm ops:check",
          "pnpm ops:verify-restore",
        ].map((command) => (
          <li key={command}>
            <code>{command}</code>
            <Check size={12} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const controls = [
  {
    id: "access",
    art: AccessArt,
    title: "Protect account areas.",
    description:
      "Protected routes and server-revocable sessions keep workspace pages behind sign-in.",
  },
  {
    id: "billing",
    art: BillingArt,
    title: "Reconcile billing events.",
    description:
      "Stripe webhooks update subscriptions transactionally, with safe retries.",
  },
  {
    id: "validation",
    art: ValidationArt,
    title: "Validate on the server.",
    description:
      "Zod-validated actions and centralized product configuration guard every write.",
  },
  {
    id: "operations",
    art: OperationsArt,
    title: "Check what you operate.",
    description:
      "Health probes, diagnostic and restore-drill commands support your launch checks.",
  },
] as const;

export function StarterProStatement() {
  const tSite = useCopy();

  return (
    <section
      className={styles.statement}
      aria-labelledby="starter-pro-statement"
      data-starter-pro-statement
    >
      <PycolorsMark width={28} height={28} />
      <p id="starter-pro-statement" className={styles.statementText}>
        {tSite(
          "Accounts, billing and workspaces arrive connected, so your time goes into the product only you can build.",
        )}
      </p>
      <a href="#readiness" className={styles.pill}>
        <ShieldCheck size={14} aria-hidden="true" />
        {tSite("See how Starter Pro is validated")}
        <ArrowRight size={14} aria-hidden="true" />
      </a>
    </section>
  );
}

export function StarterProControl() {
  const tSite = useCopy();

  return (
    <section
      className={styles.control}
      aria-labelledby="starter-pro-control-heading"
      data-starter-pro-control
    >
      <h2 id="starter-pro-control-heading" className={styles.heading}>
        {tSite("Move quickly without losing control.")}
      </h2>
      <ul className={styles.grid}>
        {controls.map(({ id, art: Art, title, description }) => (
          <li key={id} className={styles.card} data-control={id}>
            <Art />
            <p className={styles.copy}>
              <strong>{tSite(title)}</strong> {tSite(description)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
