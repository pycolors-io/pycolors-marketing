import Image from "next/image";
import {
  AppWindow,
  Blocks,
  CreditCard,
  Database,
  FileCode2,
  FolderKanban,
  KeyRound,
  Layers,
  ListChecks,
  MonitorSmartphone,
  Server,
  Smartphone,
  TabletSmartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  MOBILE_WELCOME_CAPTURE,
  PRODUCT_PREVIEW_MEDIA,
  WEB_PROJECT_CAPTURE,
} from "@/lib/products/product-preview-media";
import styles from "./product-flow.module.css";

type Product = "web" | "mobile" | "fullstack" | "template";
type Part = readonly [icon: LucideIcon, label: string];
type Flow = {
  source: Part;
  hub: Part;
  branches: readonly Part[];
  destination: { name: string; desktop?: string; phone?: true };
  caption: string;
};

function getFlow(product: Product, t: ReturnType<typeof useCopy>): Flow {
  switch (product) {
    case "web":
      return {
        source: [AppWindow, t("Web application")],
        hub: [Server, "Next.js"],
        branches: [
          [KeyRound, "Better Auth"],
          [Database, "Prisma"],
          [CreditCard, "Stripe"],
        ],
        destination: {
          name: t("Starter Pro Web"),
          desktop: PRODUCT_PREVIEW_MEDIA["starter-pro"].light,
        },
        caption: t(
          "The Next.js workspace uses Better Auth for sign-in, Prisma for data and Stripe for billing.",
        ),
      };
    case "mobile":
      return {
        source: [Smartphone, "Expo"],
        hub: [Layers, "React Native"],
        branches: [
          [Smartphone, "iOS"],
          [TabletSmartphone, "Android"],
        ],
        destination: { name: t("Starter Pro Mobile"), phone: true },
        caption: t(
          "Expo and React Native share the same app code across iOS and Android.",
        ),
      };
    case "fullstack":
      return {
        source: [MonitorSmartphone, `${t("Web")} + ${t("Mobile")}`],
        hub: [Server, "oRPC"],
        branches: [
          [Users, t("Shared accounts")],
          [FolderKanban, t("Shared projects")],
        ],
        destination: {
          name: t("Starter Pro Fullstack"),
          desktop: WEB_PROJECT_CAPTURE,
          phone: true,
        },
        caption: t(
          "The Web and Mobile clients use one oRPC API to access the same accounts and projects.",
        ),
      };
    case "template":
      return {
        source: [FileCode2, "config/site.ts"],
        hub: [Blocks, t("Sections")],
        branches: [
          [Layers, t("Features")],
          [CreditCard, t("Pricing")],
          [ListChecks, t("FAQ")],
        ],
        destination: {
          name: t("NA-AI Landing"),
          desktop: PRODUCT_PREVIEW_MEDIA["na-ai-landing"].dark,
        },
        caption: t(
          "Set the site identity in config/site.ts and edit the features, pricing and FAQ sections in React.",
        ),
      };
  }
}

function Node({
  part,
  kind,
}: {
  part: Part;
  kind: "source" | "hub" | "branch";
}) {
  const [Icon, label] = part;
  return (
    <span className={styles.node} data-flow-part={kind}>
      <Icon aria-hidden="true" size={17} strokeWidth={1.6} />
      <span>{label}</span>
    </span>
  );
}

function ResultPreview({ name, desktop, phone }: Flow["destination"]) {
  return (
    <div
      className={styles.result}
      data-flow-part="destination"
      data-phone-only={desktop ? undefined : true}
    >
      <div className={styles.frames}>
        {desktop && (
          <div className={styles.browser}>
            <div className={styles.screen}>
              <Image
                src={desktop}
                alt=""
                fill
                sizes="(min-width: 1280px) 260px, (min-width: 768px) 21vw, 224px"
                loading="lazy"
              />
            </div>
          </div>
        )}
        {phone && (
          <div className={styles.phone}>
            <Image
              src={MOBILE_WELCOME_CAPTURE}
              alt=""
              width={750}
              height={1631}
              sizes={desktop ? "56px" : "86px"}
              loading="lazy"
            />
          </div>
        )}
      </div>
      <span className={styles.resultName}>{name}</span>
    </div>
  );
}

// Each wire ends at the midpoint of its corresponding, equally sized branch.
function Connector({
  rows,
  stage,
}: {
  rows: number;
  stage: "entry" | "split" | "merge";
}) {
  const paths = Array.from({ length: rows }, (_, i) => {
    const midpoint = ((i + 0.5) / rows) * 100;
    return `M0 50 H44 V${midpoint} H100`;
  });
  return (
    <span className={styles.connector} data-flow-stage={stage}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g className={styles.axes}>
          <g
            transform={
              stage === "merge" ? "translate(100 0) scale(-1 1)" : undefined
            }
          >
            <path d={paths.join(" ")} vectorEffect="non-scaling-stroke" />
            {paths.map((path) => (
              <path
                key={path}
                d={path}
                data-flow-trace=""
                pathLength={100}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </g>
      </svg>
    </span>
  );
}

export function ProductFlow({ product }: { product: Product }) {
  const t = useCopy();
  const flow = getFlow(product, t);
  return (
    <figure
      id="product-flow"
      className={styles.figure}
      data-product-flow={product}
    >
      <div className={styles.canvas} aria-hidden="true">
        <Node kind="source" part={flow.source} />
        <Connector stage="entry" rows={1} />
        <Node kind="hub" part={flow.hub} />
        <div className={styles.fan}>
          <Connector stage="split" rows={flow.branches.length} />
          <div className={styles.branches}>
            {flow.branches.map((part) => (
              <Node key={part[1]} kind="branch" part={part} />
            ))}
          </div>
          <Connector stage="merge" rows={flow.branches.length} />
        </div>
        <ResultPreview {...flow.destination} />
      </div>
      <figcaption className={styles.caption}>{flow.caption}</figcaption>
    </figure>
  );
}
