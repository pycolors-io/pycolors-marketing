import { localizePageMetadata } from "@/lib/i18n/metadata";
import { useCopy } from "@/lib/i18n/use-copy";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleHelp,
  CreditCard,
  LifeBuoy,
  RefreshCcw,
  ShieldCheck,
} from "lucide-react";

import { MoneyPathPageEvent } from "@/components/analytics/money-path-event";
import { Container } from "@/components/container";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import frame from "@/components/marketing/framed-page.module.css";
import { cn } from "@pycolors/ui";
import framed from "../../orders/transaction-framed.module.css";

const metadata: Metadata = {
  title: "Checkout interrupted",
  description:
    "Find the right next step after an interrupted PyColors checkout: review payment uncertainty, recover purchase access or return to pricing.",
};

export default function CheckoutCancelPage() {
  const tSite = useCopy();

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn("focus:outline-none", frame.page, frame.medium)}
    >
      <MoneyPathPageEvent
        event="checkout_cancel_viewed"
        page="/checkout/cancel"
      />
      <Container>
        <div className={frame.frame}>
          <header className={frame.hero}>
            <span className={framed.heroMark}>
              <CircleHelp aria-hidden="true" />
            </span>
            <p className={frame.eyebrow}>
              {tSite("Payment status unverified")}
            </p>
            <h1 className={cn(frame.heroTitle, framed.heroTitle)}>
              {tSite("Checkout interrupted.")}
            </h1>
            <p className={frame.heroDescription}>
              {tSite(
                "This page cannot confirm whether a payment went through. If you already attempted a payment, check your purchase email or contact support before paying again.",
              )}
            </p>
            <div className={framed.heroNote}>
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              <p>
                {tSite(
                  "Opening this page does not cancel a payment or change an existing order.",
                )}
              </p>
            </div>
          </header>

          <section
            aria-labelledby="checkout-next-steps-heading"
            className={frame.band}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div className={framed.bandHeader}>
              <h2 id="checkout-next-steps-heading">
                {tSite("Before you try again")}
              </h2>
              <p>{tSite("Choose the situation that matches your purchase.")}</p>
            </div>
            <div className={cn(framed.cells, framed.cellsThree)}>
              <section
                aria-labelledby="checkout-support-heading"
                className={cn(framed.cell, framed.cellAccent)}
              >
                <div className={framed.cellHeader}>
                  <span className={framed.cellIcon}>
                    <LifeBuoy aria-hidden="true" />
                  </span>
                  <span className={frame.eyebrow}>
                    {tSite("Payment unclear")}
                  </span>
                </div>
                <h3 id="checkout-support-heading">
                  {tSite("Already tried to pay?")}
                </h3>
                <p className={framed.cellText}>
                  {tSite(
                    "Check the email address used at checkout for your purchase confirmation or access link. If the payment status is unclear, contact support before starting another checkout.",
                  )}
                </p>
                <div className={framed.situation}>
                  {tSite(
                    "You see a payment or pending transaction but have no purchase confirmation.",
                  )}
                </div>
                <div className={framed.cellAction}>
                  <MarketingLinkButton>
                    <Link href="/orders/support">
                      {tSite("Contact support")}
                    </Link>
                  </MarketingLinkButton>
                </div>
              </section>

              <section
                aria-labelledby="checkout-recovery-heading"
                className={framed.cell}
              >
                <div className={framed.cellHeader}>
                  <span className={framed.cellIcon}>
                    <RefreshCcw aria-hidden="true" />
                  </span>
                  <span className={frame.eyebrow}>
                    {tSite("Purchase access")}
                  </span>
                </div>
                <h3 id="checkout-recovery-heading">
                  {tSite("Paid, but missing access?")}
                </h3>
                <p className={framed.cellText}>
                  {tSite(
                    "Your payment was confirmed, but the access email or download is missing. Purchase recovery can help with eligible access.",
                  )}
                </p>
                <div className={framed.situation}>
                  {tSite(
                    "Request a fresh access link using the email from checkout and the product you purchased.",
                  )}
                </div>
                <div className={framed.cellAction}>
                  <MarketingLinkButton variant="outline">
                    <Link href="/orders/recover">
                      {tSite("Recover purchase access")}
                    </Link>
                  </MarketingLinkButton>
                </div>
              </section>

              <section
                aria-labelledby="checkout-retry-heading"
                className={framed.cell}
              >
                <div className={framed.cellHeader}>
                  <span className={framed.cellIcon}>
                    <CreditCard aria-hidden="true" />
                  </span>
                  <span className={frame.eyebrow}>
                    {tSite("Return to checkout")}
                  </span>
                </div>
                <h3 id="checkout-retry-heading">
                  {tSite("Payment declined or interrupted?")}
                </h3>
                <p className={framed.cellText}>
                  {tSite(
                    "Follow the instructions on the payment page. If you have not completed a payment and are not waiting for a pending one, you can return to pricing to start checkout again.",
                  )}
                </p>
                <div className={framed.situation}>
                  {tSite(
                    "If the payment page or checkout button keeps failing, contact support before trying again.",
                  )}
                </div>
                <div className={framed.cellAction}>
                  <MarketingLinkButton variant="outline">
                    <Link href="/pricing">
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      {tSite("Return to pricing")}
                    </Link>
                  </MarketingLinkButton>
                </div>
              </section>
            </div>
          </section>

          <section
            aria-labelledby="checkout-guide-heading"
            className={cn(frame.band, frame.ctaBand)}
          >
            <span className={frame.cross} aria-hidden="true" />
            <div>
              <h2 id="checkout-guide-heading" className={framed.guideTitle}>
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                {tSite("Purchase help, step by step.")}
              </h2>
              <p className={framed.guideText}>
                {tSite(
                  "Read the Starter Pro guide for purchase confirmation, access emails and recovery.",
                )}
              </p>
            </div>
            <Link
              href="/docs/starter-pro/purchase-recovery"
              className={frame.textLink}
            >
              {tSite("Starter Pro purchase help")}
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </Container>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return localizePageMetadata(metadata, "/checkout/cancel", locale);
}
