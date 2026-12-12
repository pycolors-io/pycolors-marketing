"use client";

import { Alert, Badge, Button } from "@pycolors/ui";
import { useId, useRef, useState } from "react";
import { BillingOverviewPanel } from "@/content/blocks/commerce/billing-overview";
import { InvoiceHistoryPanel } from "@/content/blocks/commerce/invoice-history";
import { PaymentMethodPanel } from "@/content/blocks/commerce/payment-method";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./billing.module.css";

const invoices = [
  { id: "NS-2604", date: "2026-04-01" },
  { id: "NS-2603", date: "2026-03-01" },
  { id: "NS-2602", date: "2026-02-01" },
] as const;
const seats = 4;
const rate = 12;

// Reveal details below a short preview without taking focus from the disclosure.
function revealInvoice(element: HTMLDivElement | null) {
  element?.scrollIntoView?.({ block: "nearest" });
}

export function Billing({
  failed,
  onRecover,
}: {
  failed: boolean;
  onRecover: () => void;
}) {
  const t = useCopy();
  const summary = useRef<HTMLSpanElement>(null);
  const detailsId = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = invoices.find(({ id }) => id === selectedId);
  const locale = t.locale === "fr" ? "fr-FR" : "en-US";
  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
  const amount = currency.format(seats * rate);
  const dates = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const latest = invoices[0];
  const due = failed ? latest.date : "2026-05-01";
  function invoiceStatus(id: string) {
    const unpaid = failed && id === latest.id;
    return (
      <Badge variant={unpaid ? "default" : "outline"}>
        {unpaid ? t("Unpaid") : t("Paid")}
      </Badge>
    );
  }

  return (
    <div className={styles.billing}>
      {failed && (
        <Alert ariaLive="off" className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-auto basis-64">
            <p className="font-semibold">{t("Payment failed")}</p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {t(
                "Retry the {value0} payment for invoice {value1} with the demo card.",
                { value0: amount, value1: latest.id },
              )}
            </p>
          </div>
          <Button
            type="button"
            className="h-auto min-h-11 max-w-full whitespace-normal motion-reduce:transition-none"
            onClick={() => {
              onRecover();
              summary.current?.focus();
            }}
          >
            {t("Retry payment")}
          </Button>
        </Alert>
      )}
      <div className={styles.summary}>
        <BillingOverviewPanel
          title={
            <span ref={summary} tabIndex={-1}>
              {t("Subscription")}
            </span>
          }
          planLabel={t("Demo plan")}
          planValue={
            <>
              Studio
              <span className="mt-4 block text-lg font-medium tracking-normal">
                {t("{value0} per month", { value0: amount })}
              </span>
            </>
          }
          statusLabel={t("Status")}
          statusValue={
            <Badge variant={failed ? "default" : "outline"}>
              {failed ? t("Past due") : t("Active")}
            </Badge>
          }
          renewalLabel={failed ? t("Overdue since") : t("Next payment")}
          renewalValue={
            <time dateTime={due}>{dates.format(new Date(due))}</time>
          }
        />
        <PaymentMethodPanel
          title={t("Payment method")}
          methodLabel={t("Demo card")}
          methodValue="•••• 4242"
          expiryLabel={t("Expires")}
          expiryValue="10 / 28"
          contactLabel={t("Cardholder")}
          contactValue="Northstar"
        />
      </div>
      <InvoiceHistoryPanel
        className={styles.history}
        title={t("Invoice history")}
        dateLabel={t("Date")}
        amountLabel={t("Amount")}
        statusLabel={t("Status")}
        actionLabel={t("Action")}
        invoices={invoices.map(({ id, date }) => {
          const expanded = selectedId === id;
          const label = expanded ? t("Close invoice") : t("View invoice");
          return {
            id,
            date: <time dateTime={date}>{dates.format(new Date(date))}</time>,
            amount,
            status: invoiceStatus(id),
            action: (
              <Button
                variant="outline"
                size="sm"
                type="button"
                className="h-auto min-h-10 py-2 motion-reduce:transition-none pointer-coarse:min-h-11"
                aria-label={`${label} ${id}`}
                aria-expanded={expanded}
                aria-controls={detailsId}
                onClick={() => setSelectedId(expanded ? null : id)}
              >
                {label}
              </Button>
            ),
          };
        })}
      />
      <div id={detailsId} role="status" className="empty:sr-only">
        {selected && (
          <div
            key={selected.id}
            ref={revealInvoice}
            className="space-y-3 rounded-md border border-border bg-muted/20 p-5 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">
                {t("Invoice {value0}", { value0: selected.id })}
              </h3>
              {invoiceStatus(selected.id)}
            </div>
            <p className="text-muted-foreground">
              Northstar · Studio · {dates.format(new Date(selected.date))}
            </p>
            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
              <span>
                {t("{value0} seats at {value1} each", {
                  value0: seats,
                  value1: currency.format(rate),
                })}
              </span>
              <strong className="tabular-nums">{amount}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
