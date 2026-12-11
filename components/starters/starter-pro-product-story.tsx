import { ArrowRight, CreditCard, KeyRound, ListChecks } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { ProductPreviewWindow } from "@/components/marketing/product-preview-window";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./starter-pro-product-story.module.css";

const story = [
  {
    id: "accounts",
    icon: KeyRound,
    topic: "Authentication & access",
    title: "Give accounts and sessions a clear foundation.",
    description:
      "Better Auth supports password sign-in, Google and GitHub OAuth, email verification, password resets and sessions.",
    href: "/docs/starter-pro/auth",
    link: "Authentication guide",
    capture: null,
  },
  {
    id: "projects",
    icon: ListChecks,
    topic: "Prisma + PostgreSQL",
    title: "Persistent project work",
    description:
      "Adapt a persisted workspace workflow with assigned tasks, due dates, comments and archiving.",
    href: "/docs/starter-pro/recipes",
    link: "Business recipes",
    capture: {
      src: "/images/starters/pro/project-work-coral-2x.png",
      alt: "Starter Pro project with assigned tasks, due dates and a task discussion",
      label: "Coral Signal",
    },
  },
  {
    id: "billing",
    icon: CreditCard,
    topic: "Billing & subscriptions",
    title: "Connect subscriptions to your application.",
    description:
      "Checkout, customer portal and webhook-backed subscriptions. Configure and test your Stripe account.",
    href: "/docs/starter-pro/billing-testing",
    link: "Billing test guide",
    capture: {
      src: "/images/starters/pro/billing-emerald-2x.png",
      alt: "Starter Pro billing screen showing a synthetic subscription, billing status and sample invoices",
      label: "Emerald Console",
    },
  },
] as const;

export function StarterProProductStory({
  dashboardPreview,
}: Readonly<{ dashboardPreview: ReactNode }>) {
  const tSite = useCopy();

  return (
    <section
      className={styles.story}
      aria-label={tSite("Inside Starter Pro")}
      data-starter-pro-story
    >
      {story.map(
        ({
          id,
          icon: Icon,
          topic,
          title,
          description,
          href,
          link,
          capture,
        }) => (
          <article
            key={id}
            className={styles.row}
            data-starter-pro-story-row={id}
          >
            <div className={styles.copy}>
              <p className={styles.topic}>
                <Icon size={16} aria-hidden="true" />
                {tSite(topic)}
              </p>
              <h2 className={styles.title}>{tSite(title)}</h2>
              <p className={styles.description}>{tSite(description)}</p>
              <Link href={href} className={styles.link}>
                {tSite(link)}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.visual} data-starter-pro-story-visual>
              {capture ? (
                <figure className={styles.capture}>
                  <ProductPreviewWindow label={tSite(capture.label)}>
                    <Image
                      className={styles.image}
                      src={capture.src}
                      alt={tSite(capture.alt)}
                      width={2880}
                      height={2000}
                      sizes="(min-width: 91.5rem) 790px, (min-width: 64rem) 56vw, 94vw"
                    />
                  </ProductPreviewWindow>
                  <figcaption className={styles.caption}>
                    {tSite("Light theme · Demonstration data")}
                  </figcaption>
                </figure>
              ) : (
                dashboardPreview
              )}
            </div>
          </article>
        ),
      )}
    </section>
  );
}
